import type { BookId } from '../../../src/core/bible/books.ts';
import { toOsisId, type VerseIndex } from '../../../src/core/bible/verse-ref.ts';
import { CANONICAL_VERSIFICATION } from '../../../src/core/bible/versification.ts';
import {
  DATASET_SCHEMA_VERSION,
  type DatasetProvenance,
  type ImportNotice,
  type TranslationTextFile,
} from '../../../src/core/datasets/formats.ts';
import { getTranslationManifest } from '../../../src/translations/registry.ts';
import { stripByteOrderMark } from '../lib/files.ts';
import { createNotice } from '../lib/notices.ts';
import { omissionsAllowed, omittedVerseNotices } from '../lib/omitted-verses.ts';
import { defectsFor } from '../lib/source-defects.ts';
import { VERSE_MAPS, type MappedTranslationId, type VerseMap } from '../lib/verse-maps.ts';
import { cleanVerseText, editorialNumbersIn } from './ebible-vpl.ts';

/**
 * Importer for a Bible published as one USFM file per book (https://ubsicap.github.io/usfm/), the
 * form volunteer digitisations such as the Bible Society of India's Tamil, Malayalam, Telugu and
 * Kannada Bibles arrive in.
 *
 * Read marker by marker rather than line by line: these files put a verse after a paragraph mark
 * on the same line, or two verses on one line, as freely as they give each its own.
 *
 * What is kept is the verse text. A book's identification, titles and running heads, the section
 * headings an edition sets between verses, its cross-references and footnotes are left out — the
 * KJV text beside them carries none of these either — and so is the layout (paragraphs, poetry
 * indents). A psalm's title opens its first verse, as the KJV prints it. Any marker not named
 * here is refused rather than guessed at, because each would need a decision about what reaches
 * the reader, and a marker left in the text would be shown to them as scripture.
 *
 * Where an edition divides or numbers its verses differently from the KJV, `verse-maps.ts` says
 * how, one place at a time.
 */

/** The USFM code of each book, keyed by the book it names (see `BOOK_CODES` in ebible-vpl.ts). */
export const USFM_BOOK_CODES: Readonly<Record<BookId, string>> = {
  Gen: 'GEN',
  Exod: 'EXO',
  Lev: 'LEV',
  Num: 'NUM',
  Deut: 'DEU',
  Josh: 'JOS',
  Judg: 'JDG',
  Ruth: 'RUT',
  '1Sam': '1SA',
  '2Sam': '2SA',
  '1Kgs': '1KI',
  '2Kgs': '2KI',
  '1Chr': '1CH',
  '2Chr': '2CH',
  Ezra: 'EZR',
  Neh: 'NEH',
  Esth: 'EST',
  Job: 'JOB',
  Ps: 'PSA',
  Prov: 'PRO',
  Eccl: 'ECC',
  Song: 'SNG',
  Isa: 'ISA',
  Jer: 'JER',
  Lam: 'LAM',
  Ezek: 'EZK',
  Dan: 'DAN',
  Hos: 'HOS',
  Joel: 'JOL',
  Amos: 'AMO',
  Obad: 'OBA',
  Jonah: 'JON',
  Mic: 'MIC',
  Nah: 'NAM',
  Hab: 'HAB',
  Zeph: 'ZEP',
  Hag: 'HAG',
  Zech: 'ZEC',
  Mal: 'MAL',
  Matt: 'MAT',
  Mark: 'MRK',
  Luke: 'LUK',
  John: 'JHN',
  Acts: 'ACT',
  Rom: 'ROM',
  '1Cor': '1CO',
  '2Cor': '2CO',
  Gal: 'GAL',
  Eph: 'EPH',
  Phil: 'PHP',
  Col: 'COL',
  '1Thess': '1TH',
  '2Thess': '2TH',
  '1Tim': '1TI',
  '2Tim': '2TI',
  Titus: 'TIT',
  Phlm: 'PHM',
  Heb: 'HEB',
  Jas: 'JAS',
  '1Pet': '1PE',
  '2Pet': '2PE',
  '1John': '1JN',
  '2John': '2JN',
  '3John': '3JN',
  Jude: 'JUD',
  Rev: 'REV',
};

const BOOK_IDS_BY_CODE: ReadonlyMap<string, BookId> = new Map(
  Object.entries(USFM_BOOK_CODES).map(([id, code]) => [code, id as BookId]),
);

/**
 * A marker — `\v`, `\q1`, `\qs*`, `\+w` — or a backslash with nothing a marker could be after it.
 * A verse number may follow `\v` with no space (`\v5`).
 */
const MARKER = /\\\+?([a-z]+)(\d*)(\*?)|\\/g;
/**
 * A verse's number, which a hand-typed file sometimes runs straight into the first word, and
 * sometimes types partly in the script's own digits (`3೦` for 30 in the Kannada).
 */
const INDIC_DIGIT = '\u0BE6-\u0BEF\u0C66-\u0C6F\u0CE6-\u0CEF\u0D66-\u0D6F';
const VERSE_NUMBER = new RegExp(
  `^\\s*([0-9${INDIC_DIGIT}]+(?:\\s*[-,]\\s*[0-9${INDIC_DIGIT}]+)?)(?![0-9${INDIC_DIGIT}])\\s*`,
  'u',
);
/** `17 -18`, `4 - 5` and `14,15` are all the range `17-18`, `4-5`, `14-15`. */
function verseNumberOf(typed: string): string {
  return asciiDigits(typed).replace(/\s*[-,]\s*/, '-');
}
/** Tamil, Telugu, Kannada and Malayalam digits all sit at 6 to 15 in their block of sixteen. */
function asciiDigits(text: string): string {
  return text.replace(new RegExp(`[${INDIC_DIGIT}]`, 'gu'), (digit) =>
    String(((digit.codePointAt(0) ?? 0) % 16) - 6),
  );
}
/**
 * A known marker typed with a capital or a space after the backslash (`\P`, `\ p`, `\MT`), or a
 * verse number with the `v` left out (`\25`). Read as the marker it plainly is, and counted.
 */
const MISTYPED_MARKER = /\\ ?([A-Za-z]+)(\d*)|\\(?=\d)/g;
/**
 * A verse marker that lost its backslash after a paragraph mark: `\pi v 27 …`. Only `v`, a
 * number and a space, at the very start of the paragraph's text, which no verse in these
 * languages' scripts begins with.
 */
const LOST_VERSE_MARKER = /^\s*(v?)\s*(\d+(?:-\d+)?)\s+/;

/**
 * Markers whose content runs to the end of the line and is not verse text: the book's
 * identification and titles, a chapter's label, and the headings and cross-references an
 * edition sets between verses.
 */
const LINE_MARKERS: ReadonlySet<string> = new Set([
  'ide',
  'rem',
  'h',
  'toc1',
  'toc2',
  'toc3',
  'mt',
  'mt1',
  'mt2',
  'mt3',
  'cl',
]);
const HEADING_MARKERS: ReadonlySet<string> = new Set([
  'ms',
  'ms1',
  'ms2',
  's',
  's1',
  's2',
  'sr',
  'r',
  // The Hebrew letter over each stanza of Psalm 119, which the KJV text does not carry either.
  'qa',
]);
/** Layout only: the text after one of these belongs to the verse it is in. */
const PARAGRAPH_MARKERS: ReadonlySet<string> = new Set([
  'p',
  'm',
  'nb',
  'pi',
  'pi1',
  'pi2',
  'q',
  'q1',
  'q2',
  'q3',
]);

/** Every marker this importer reads, for recognising one that was mistyped. */
const KNOWN_MARKERS: ReadonlySet<string> = new Set([
  ...LINE_MARKERS,
  ...HEADING_MARKERS,
  ...PARAGRAPH_MARKERS,
  'id',
  'c',
  'v',
  'd',
  'f',
  'qs',
]);

/**
 * The edition's own verse number, left in a verse that the digitisers joined to the one before it
 * so that the text fits the KJV numbering — `(43)` in the Tamil Old Version's 1 Samuel 20:42,
 * where the edition has a forty-third verse and the KJV does not. The same kind of editor's note
 * the eBible importer takes out of other editions, in this edition's notation.
 */
const SOURCE_VERSE_NUMBER = /\(\d+\)/g;

/**
 * Characters a web form encoded and the digitisation kept as text: `&quot;` for a quotation mark
 * in the Tamil Old Version's Psalms. They are decoded, which changes no word, and anything that
 * still looks like an entity afterwards stops the build rather than reaching a reader.
 */
const ENTITIES: Readonly<Record<string, string>> = {
  '&quot;': '"',
  '&#39;': "'",
  '&amp;': '&',
  '&lt;': '<',
  '&gt;': '>',
};
const ENTITY = /&(?:quot|#39|amp|lt|gt);/g;
const LEFTOVER_ENTITY = /&#?\w+;/;

/** `Gen.31.4` → its parts; refused if it is not a verse of the canon's books. */
function parseOsisVerse(osisId: string): { book: BookId; chapter: number; verse: number } {
  const [code = '', chapter = '', verse = ''] = osisId.split('.');
  const book = Object.keys(USFM_BOOK_CODES).find((id) => id === code);
  if (book === undefined || !/^\d+$/.test(chapter) || !/^\d+$/.test(verse)) {
    throw new Error(`verse-maps.ts: "${osisId}" is not a verse reference.`);
  }
  return { book: book as BookId, chapter: Number(chapter), verse: Number(verse) };
}

function kjvIndexOf(osisId: string): VerseIndex {
  const index = CANONICAL_VERSIFICATION.indexOf(parseOsisVerse(osisId));
  if (index === undefined) {
    throw new Error(`verse-maps.ts: ${osisId} is not in the KJV versification.`);
  }
  return index;
}

/** The verse map, resolved to lookups, with a record of which entries the import used. */
function resolveVerseMap(map: VerseMap) {
  const markers = new Map(
    map.markers.map((entry) => [`${entry.chapter}|${entry.after ?? ''}|${entry.wrote}`, entry]),
  );
  const renumbered = new Map<string, { index: VerseIndex; entry: string }>();
  for (const { from, through, to } of map.renumbered) {
    const start = parseOsisVerse(from);
    const end = parseOsisVerse(through);
    const target = kjvIndexOf(to);
    if (start.book !== end.book || start.chapter !== end.chapter || end.verse < start.verse) {
      throw new Error(`verse-maps.ts: ${from}–${through} is not a run of verses in one chapter.`);
    }
    for (let verse = start.verse; verse <= end.verse; verse += 1) {
      renumbered.set(`${start.book}.${String(start.chapter)}.${String(verse)}`, {
        index: target + verse - start.verse,
        entry: from,
      });
    }
  }
  /** Every verse of a passage printed as one, to the first verse of that passage. */
  const together = new Map<VerseIndex, VerseIndex>();
  for (const { first, last } of map.together) {
    const start = kjvIndexOf(first);
    const end = kjvIndexOf(last);
    if (end <= start) {
      throw new Error(`verse-maps.ts: ${first}–${last} is not a passage of two verses or more.`);
    }
    for (let index = start; index <= end; index += 1) {
      if (together.has(index)) {
        throw new Error(
          `verse-maps.ts: ${toOsisId(CANONICAL_VERSIFICATION.refAt(index))} is in two passages.`,
        );
      }
      together.set(index, start);
    }
  }
  const loose = new Map((map.loose ?? []).map(({ verse, is }) => [verse, is]));
  return {
    markers,
    renumbered,
    together,
    loose,
    firsts: map.together.map(({ first }) => first),
  };
}

/**
 * What a repair may change: markers (and the Latin letters they are spelled in, which is all a
 * stray `s` after `\v` is), digits, spacing, and the full stop a typist sets after a number.
 * Every letter of the scripture's own script has to survive it, so this guards the words of the
 * Indic texts repairs exist for. Compared as code points: only their count matters, not how they
 * combine on screen.
 */
function lettersOf(text: string): string {
  return Array.from(text.replace(/[\\A-Za-z*.]|\p{Nd}|\s|-/gu, ''))
    .sort()
    .join('');
}

/** True when `find` is a line the text then has again, word for word, straight after it. */
function repeats(find: string, books: readonly string[]): boolean {
  const inOrder = (text: string) => text.replace(/[\\A-Za-z*]|\p{Nd}|\s|-/gu, '');
  return books.some((text) => {
    const at = text.indexOf(find);
    if (at < 0) {
      return false;
    }
    const next = text.slice(at + find.length).split('\n')[0] ?? '';
    return inOrder(find) !== '' && inOrder(find) === inOrder(next);
  });
}

/** Applies `verse-maps.ts`'s repairs to the books, each exactly once in the whole text. */
function repairBooks(
  books: readonly string[],
  translationId: MappedTranslationId,
  verseMap: VerseMap,
): string[] {
  const repaired = [...books];
  for (const { find, replace, removesRepeat } of verseMap.repairs ?? []) {
    const changesWords = removesRepeat
      ? !repeats(find, repaired)
      : lettersOf(find) !== lettersOf(replace);
    if (changesWords) {
      throw new Error(
        `verse-maps.ts: a repair for ${translationId} changes the words, not only the markup: ` +
          `"${find.slice(0, 60)}".`,
      );
    }
    const hits = repaired.flatMap((text, at) => (text.split(find).length - 1 > 0 ? [at] : []));
    const count = repaired.reduce((sum, text) => sum + text.split(find).length - 1, 0);
    const at = hits[0];
    if (count !== 1 || at === undefined) {
      throw new Error(
        `verse-maps.ts: a repair for ${translationId} matches ${String(count)} places, not one: ` +
          `"${find.slice(0, 60)}".`,
      );
    }
    repaired[at] = (repaired[at] ?? '').replace(find, () => replace);
  }
  return repaired;
}

export function importUsfmBooks(
  books: readonly string[],
  translationId: MappedTranslationId,
  provenance: DatasetProvenance,
  // Passed in by tests that exercise a builder's wiring against a fixture, which has none of the
  // real digitisation's places for the real map to name.
  verseMap: VerseMap = VERSE_MAPS[translationId],
): TranslationTextFile {
  // The credit travels in the file: it is served on its own and kept on readers' devices.
  const manifest = getTranslationManifest(translationId);
  const versification = CANONICAL_VERSIFICATION;
  const osisIdAt = (index: VerseIndex) => toOsisId(versification.refAt(index));
  const map = resolveVerseMap(verseMap);
  const usedMarkers = new Set<string>();
  const usedRenumberings = new Set<string>();
  const usedPassages = new Set<VerseIndex>();
  const usedLoose = new Set<string>();

  const raw = new Array<string | undefined>(versification.verseCount).fill(undefined);
  /** Verses printed inside another, to that other. */
  const printedWith = new Map<VerseIndex, VerseIndex>();
  const seenBooks = new Set<BookId>();
  /** Verses that ran on past their `\v`, under a paragraph mark or on a line of their own. */
  const continued = new Set<VerseIndex>();
  const correctedMarkers: string[] = [];
  const recoveredMarkers: string[] = [];
  let headings = 0;
  let footnotes = 0;
  let mistyped = 0;

  repairBooks(books, translationId, verseMap).forEach((text, fileOffset) => {
    const where = (line: number) => `${translationId} book file ${fileOffset + 1}, line ${line}`;
    let book: BookId | undefined;
    let chapter: number | undefined;
    /** The verse text is going to, until the next verse marker. */
    let current: VerseIndex | undefined;
    /** The verse marker before the next one in this chapter, as written. */
    let previousMarker: string | null = null;
    /** A psalm's title, waiting for the verse it opens. */
    let title = '';
    let inFootnote = false;

    const appendTo = (more: string, lineNumber: number, runOn: boolean) => {
      if (more.trim() === '') {
        return;
      }
      if (current === undefined) {
        // A heading set as plain text before a chapter's first verse, listed like a loose
        // backslash under `Book.chapter.0`.
        const location = `${book ?? '?'}.${String(chapter ?? 0)}.0`;
        if (map.loose.get(location) === 'heading') {
          usedLoose.add(location);
          headings += 1;
          return;
        }
        throw new Error(
          `${where(lineNumber)}: text outside any verse: "${more.trim().slice(0, 60)}".`,
        );
      }
      raw[current] = `${raw[current] ?? ''} ${more}`;
      if (runOn) {
        continued.add(current);
      }
    };

    /** Maps one of the edition's verses to the KJV verse it is. */
    const kjvIndex = (bookId: BookId, chapterNumber: number, verse: number, lineNumber: number) => {
      const osisId = `${bookId}.${String(chapterNumber)}.${String(verse)}`;
      const renumbering = map.renumbered.get(osisId);
      if (renumbering !== undefined) {
        usedRenumberings.add(renumbering.entry);
        return renumbering.index;
      }
      const index = versification.indexOf({ book: bookId, chapter: chapterNumber, verse });
      if (index === undefined) {
        throw new Error(`${where(lineNumber)}: ${osisId} is not in the KJV versification.`);
      }
      return index;
    };

    const startVerse = (written: string, lineNumber: number) => {
      if (book === undefined || chapter === undefined) {
        throw new Error(`${where(lineNumber)}: a verse before its chapter.`);
      }
      const chapterId = `${book}.${String(chapter)}`;
      const key = `${chapterId}|${previousMarker ?? ''}|${written}`;
      const correction = map.markers.get(key);
      previousMarker = written;
      const marker = correction?.means ?? written;
      if (correction !== undefined) {
        usedMarkers.add(key);
        correctedMarkers.push(`${chapterId}.${written === '' ? '(no number)' : written}`);
      }
      const numbers = /^(\d+)(?:-(\d+))?$/.exec(marker);
      const first = Number(numbers?.[1]);
      const last = Number(numbers?.[2] ?? numbers?.[1]);
      if (numbers === null || last < first) {
        throw new Error(`${where(lineNumber)}: malformed verse "\\v ${written}".`);
      }
      const targets: VerseIndex[] = [];
      for (let verse = first; verse <= last; verse += 1) {
        targets.push(kjvIndex(book, chapter, verse, lineNumber));
      }
      const [head = 0, ...rest] = targets;
      const passage = map.together.get(head);
      if (passage !== undefined) {
        // A passage printed as one: whatever the pieces are numbered, they all go to its first
        // verse, in the order the edition prints them.
        if (targets.some((target) => map.together.get(target) !== passage)) {
          throw new Error(
            `${where(lineNumber)}: "\\v ${written}" reaches past the passage at ${osisIdAt(passage)}.`,
          );
        }
        usedPassages.add(passage);
        current = passage;
      } else if (correction !== undefined && head === current) {
        // The second half of a verse the edition split in two: back onto the first half.
        current = head;
      } else {
        if (raw[head] !== undefined || printedWith.has(head)) {
          throw new Error(`${where(lineNumber)}: duplicate verse ${osisIdAt(head)}.`);
        }
        rest.forEach((target, offset) => {
          if (
            target !== head + offset + 1 ||
            raw[target] !== undefined ||
            printedWith.has(target)
          ) {
            throw new Error(`${where(lineNumber)}: "\\v ${written}" is not a run of new verses.`);
          }
          printedWith.set(target, head);
        });
        raw[head] = '';
        current = head;
      }
      if (title !== '') {
        appendTo(title, lineNumber, false);
        title = '';
      }
    };

    stripByteOrderMark(text)
      .split(/\r?\n/)
      .forEach((typed, lineOffset) => {
        const lineNumber = lineOffset + 1;
        const line = typed.replace(
          MISTYPED_MARKER,
          (whole: string, name: string | undefined, digits: string | undefined) => {
            if (name === undefined) {
              mistyped += 1;
              return '\\v ';
            }
            const tag = `${name.toLowerCase()}${digits ?? ''}`;
            if (whole === `\\${tag}` || !KNOWN_MARKERS.has(name.toLowerCase())) {
              return whole;
            }
            mistyped += 1;
            return `\\${tag}`;
          },
        );
        const markers = [...line.matchAll(MARKER)];
        const firstMarker = markers[0];
        const leading = line.slice(0, firstMarker?.index ?? line.length);
        if (inFootnote) {
          // A footnote is closed on the line it opens on in every source seen so far.
          throw new Error(`${where(lineNumber)}: a footnote runs past the end of its line.`);
        }
        // A line that does not start with a marker continues the verse above it.
        appendTo(leading, lineNumber, true);
        for (let at = 0; at < markers.length; at += 1) {
          const match = markers[at];
          if (match === undefined) {
            continue;
          }
          const [whole, name, digits = '', closing = ''] = match;
          const contentStart = match.index + whole.length;
          const content = line.slice(contentStart, markers[at + 1]?.index ?? line.length);
          const restOfLine = line.slice(contentStart);
          if (name === undefined) {
            if (inFootnote) {
              continue;
            }
            const location =
              current !== undefined
                ? osisIdAt(current)
                : `${book ?? '?'}.${String(chapter ?? 0)}.0`;
            const is = map.loose.get(location);
            if (is === undefined) {
              throw new Error(
                `${where(lineNumber)}: a backslash with no marker after it, in ${location}. ` +
                  `Read it and list it in verse-maps.ts as a heading or as text.`,
              );
            }
            usedLoose.add(location);
            if (is === 'heading') {
              headings += 1;
              return;
            }
            appendTo(content, lineNumber, false);
            continue;
          }
          const tag = name === 'v' ? 'v' : `${name}${digits}`;

          if (inFootnote) {
            if (tag === 'f' && closing === '*') {
              inFootnote = false;
              appendTo(content, lineNumber, false);
            }
            continue;
          }
          if (tag === 'id') {
            const code = restOfLine.trim().split(/\s/)[0] ?? '';
            const id = BOOK_IDS_BY_CODE.get(code);
            if (id === undefined) {
              throw new Error(`${where(lineNumber)}: unknown book code "${code}".`);
            }
            // Some files repeat their own \id with a longer description; another book's is a
            // file holding two books, or one book in two files.
            if (book !== id) {
              if (seenBooks.has(id) || book !== undefined) {
                throw new Error(`${where(lineNumber)}: ${id} is in more than one file.`);
              }
              seenBooks.add(id);
              book = id;
            }
            return;
          }
          if (LINE_MARKERS.has(tag)) {
            return;
          }
          if (HEADING_MARKERS.has(tag)) {
            headings += 1;
            return;
          }
          if (book === undefined) {
            throw new Error(`${where(lineNumber)}: \\${tag} before the book's \\id.`);
          }
          if (tag === 'c') {
            chapter = Number(restOfLine.trim());
            current = undefined;
            previousMarker = null;
            return;
          }
          if (tag === 'd') {
            // A psalm's title. The KJV prints it as the start of verse 1, and so does the app.
            title = `${title} ${restOfLine}`.trim();
            return;
          }
          if (tag === 'v') {
            // `\v5` carries its number in the marker; otherwise it starts the content. A marker
            // with no number at all is read as '' — refused unless verse-maps.ts says which it is.
            const range = digits !== '' ? (/^-\d+/.exec(content)?.[0] ?? '') : '';
            const number = digits !== '' ? null : VERSE_NUMBER.exec(content);
            const written = digits !== '' ? `${digits}${range}` : verseNumberOf(number?.[1] ?? '');
            startVerse(written, lineNumber);
            appendTo(
              content.slice(digits !== '' ? range.length : (number?.[0].length ?? 0)),
              lineNumber,
              false,
            );
            continue;
          }
          if (PARAGRAPH_MARKERS.has(tag)) {
            // Without its `v` too (`\q1 2 …`, Jonah's psalm in the Kannada) only when the number is
            // the very next verse, so that a line beginning with a numeral is not read as one.
            const lost = LOST_VERSE_MARKER.exec(content);
            const next = String(Number(/\d+$/.exec(previousMarker ?? '')?.[0] ?? '0') + 1);
            if (
              lost?.[2] !== undefined &&
              (lost[1] === 'v' ||
                // …and never before a chapter's first verse, where a numbered heading can stand.
                (previousMarker !== null && (lost[2] === next || lost[2].startsWith(`${next}-`))))
            ) {
              startVerse(lost[2], lineNumber);
              recoveredMarkers.push(osisIdAt(current ?? 0));
              appendTo(content.slice(lost[0].length), lineNumber, false);
            } else {
              appendTo(content, lineNumber, true);
            }
            continue;
          }
          if (tag === 'qs') {
            // "Selah", set apart in the margin: the word stays, its markers go.
            appendTo(content, lineNumber, false);
            continue;
          }
          if (tag === 'f' && closing === '') {
            footnotes += 1;
            inFootnote = true;
            continue;
          }
          throw new Error(
            `${where(lineNumber)}: the marker \\${tag}${closing} is not one this importer handles.`,
          );
        }
      });
  });

  // Every entry in the verse map has to have been needed, or it is rearranging verses that are
  // already right — an upstream file corrected since, or an entry mistyped when it was written.
  const unused = [
    ...[...map.markers.keys()].filter((key) => !usedMarkers.has(key)),
    ...verseMap.renumbered.map(({ from }) => from).filter((from) => !usedRenumberings.has(from)),
    ...map.firsts.filter((first) => !usedPassages.has(kjvIndexOf(first))),
    ...[...map.loose.keys()].filter((verse) => !usedLoose.has(verse)),
  ];
  if (unused.length > 0) {
    throw new Error(
      `${translationId}: ${String(unused.length)} entr${unused.length === 1 ? 'y' : 'ies'} in ` +
        `verse-maps.ts matched nothing (${unused.join(', ')}).`,
    );
  }
  for (const [index, first] of map.together) {
    if (index !== first) {
      printedWith.set(index, first);
    }
  }

  const lost = new Set((verseMap.lost ?? []).map(kjvIndexOf));
  const allowedBlanks = omissionsAllowed(translationId);
  const missing = raw.flatMap((verseText, index) =>
    verseText === undefined &&
    !printedWith.has(index) &&
    !lost.has(index) &&
    !allowedBlanks.has(osisIdAt(index))
      ? [index]
      : [],
  );
  if (missing.length > 0) {
    throw new Error(
      `${translationId}: ${missing.length} verses are missing, ` +
        `e.g. ${missing.slice(0, 5).map(osisIdAt).join(', ')}.`,
    );
  }

  const defects = defectsFor(translationId);
  const footnoteCalls: VerseIndex[] = [];
  const anusvara: VerseIndex[] = [];
  const corrected: VerseIndex[] = [];
  const decoded: VerseIndex[] = [];
  const renumbered: VerseIndex[] = [];
  const verses = raw.map((text = '', index) => {
    const osisId = osisIdAt(index);
    if (text.includes('\\')) {
      throw new Error(`${translationId}: ${osisId} carries USFM markup: "${text.slice(0, 80)}".`);
    }
    let sourceText = text;
    const defect = defects.get(osisId);
    if (defect !== undefined && sourceText.includes(defect.remove)) {
      sourceText = sourceText.replaceAll(defect.remove, '');
      corrected.push(index);
    }
    if (verseMap.zeroForAnusvara === true) {
      const read = sourceText.replace(/(?<=[\u0C80-\u0CE5\u200C\u200D])\u0CE6/gu, '\u0C82');
      if (read !== sourceText) {
        anusvara.push(index);
        sourceText = read;
      }
    }
    const unescaped = sourceText.replace(ENTITY, (entity) => ENTITIES[entity] ?? entity);
    if (unescaped !== sourceText) {
      decoded.push(index);
    }
    if (LEFTOVER_ENTITY.test(unescaped)) {
      throw new Error(`${translationId}: ${osisId} still carries an HTML entity after decoding.`);
    }
    let withoutSourceNumber = unescaped.replace(SOURCE_VERSE_NUMBER, ' ');
    if (withoutSourceNumber !== unescaped) {
      renumbered.push(index);
    }
    // In any script: one digit of these was typed as the Telugu ౩.
    if (verseMap.footnoteCalls === true && /\p{Nd}/u.test(withoutSourceNumber)) {
      if (/\p{Nd}{2}/u.test(withoutSourceNumber)) {
        throw new Error(`${translationId}: ${osisId} has a number in it, not a footnote call.`);
      }
      withoutSourceNumber = withoutSourceNumber.replace(/\p{Nd}/gu, ' ');
      footnoteCalls.push(index);
    }
    const leftOver = editorialNumbersIn(withoutSourceNumber);
    if (leftOver.length > 0) {
      throw new Error(
        `${translationId}: ${osisId} still carries ${leftOver.join(', ')} after the edition's ` +
          `own verse numbers were taken out.`,
      );
    }
    return cleanVerseText(withoutSourceNumber);
  });
  const bracketed: VerseIndex[] = [];
  if (verseMap.bracketsAcrossVerses === true) {
    let open = false;
    for (const [index, text] of verses.entries()) {
      if (text === '') {
        continue;
      }
      let depth: number = open ? 1 : 0;
      for (const character of text) {
        depth += character === '[' ? 1 : character === ']' ? -1 : 0;
      }
      if (depth < 0 || depth > 1) {
        throw new Error(`${translationId}: ${osisIdAt(index)} has brackets that do not pair.`);
      }
      if (open || depth === 1) {
        verses[index] = `${open ? '[' : ''}${text}${depth === 1 ? ']' : ''}`;
        bracketed.push(index);
      }
      open = depth === 1;
    }
    if (open) {
      throw new Error(`${translationId}: a bracket is still open at the end of the text.`);
    }
  }
  for (const index of lost) {
    if (verses[index] !== '') {
      throw new Error(
        `${translationId}: ${osisIdAt(index)} is listed as lost in verse-maps.ts but has text.`,
      );
    }
  }
  for (const [index, carrier] of printedWith) {
    if (verses[carrier] === '') {
      throw new Error(
        `${translationId}: ${osisIdAt(index)} is printed with ${osisIdAt(carrier)}, which has no text.`,
      );
    }
  }

  // As in the eBible importer: a correction that matched nothing is a list entry that lies.
  if (corrected.length !== defects.size) {
    const applied = new Set(corrected.map(osisIdAt));
    const unapplied = [...defects.keys()].filter((osisId) => !applied.has(osisId));
    throw new Error(
      `${translationId}: ${String(unapplied.length)} correction(s) in source-defects.ts matched ` +
        `nothing (${unapplied.join(', ')}).`,
    );
  }

  const notices: ImportNotice[] = [];
  const notice = (message: string, items: readonly string[]) => {
    if (items.length > 0) {
      notices.push(createNotice('info', message, items));
    }
  };
  notice(
    'Text that is not the translation’s, taken out of these verses: see ' +
      'scripts/data/lib/source-defects.ts for what was removed from each and why.',
    corrected.map(osisIdAt),
  );
  notice(
    'HTML entities the digitisation left in the text (such as &quot;) were decoded to the ' +
      'characters they stand for.',
    decoded.map(osisIdAt),
  );
  notice(
    'The edition numbers these verses differently from the KJV numbering used here, and ' +
      'its own number has been removed from the text.',
    renumbered.map(osisIdAt),
  );
  notice(
    'Text the source sets on a line after the verse is kept with that verse.',
    [...continued].sort((a, b) => a - b).map(osisIdAt),
  );
  notice(
    'Verses the edition prints together with a neighbour: their text is kept with the first ' +
      'verse of the passage, and these are marked as printed with it.',
    [...printedWith.keys()].sort((a, b) => a - b).map(osisIdAt),
  );
  notice(
    'Verse numbers the digitisation has wrong, read as the printed edition numbers them: see ' +
      'scripts/data/lib/verse-maps.ts.',
    correctedMarkers,
  );
  notice(
    'Verse markers that had lost their backslash after a paragraph mark, read as verse markers.',
    recoveredMarkers,
  );
  notice(
    'Section headings and cross-references set between verses, left out as the KJV text has none.',
    headings > 0 ? [`${String(headings)} headings`] : [],
  );
  notice(
    'Footnotes left out of the verse text.',
    footnotes > 0 ? [`${String(footnotes)} notes`] : [],
  );
  notice(
    'Markers typed with a capital, a space after the backslash, or a verse number without its ' +
      '"v", read as the markers they are.',
    mistyped > 0 ? [`${String(mistyped)} markers`] : [],
  );
  notice(
    'The digit zero (೦) typed for the anusvara (ಂ) inside a word, read as the anusvara.',
    anusvara.map(osisIdAt),
  );
  notice(
    'Footnote calls (a digit set against a word) taken out: the footnotes themselves are not in ' +
      'the digitisation.',
    footnoteCalls.map(osisIdAt),
  );
  notice(
    'A bracket the edition opens in one verse and closes in a later one, closed and reopened at ' +
      'each verse so that every verse of the passage is bracketed on its own.',
    bracketed.map(osisIdAt),
  );
  notice(
    'Markup repaired before reading — a verse number typed as text, a heading typed as a verse — ' +
      'with no word changed: see scripts/data/lib/verse-maps.ts.',
    (verseMap.repairs ?? []).map(({ find }) => find.replace(/\s+/g, ' ').trim().slice(0, 40)),
  );
  notice(
    'Verses the edition prints but the digitisation has no words for; left blank and marked as ' +
      'such, not filled in from another copy.',
    [...lost].sort((a, b) => a - b).map(osisIdAt),
  );
  notices.push(
    ...omittedVerseNotices(
      translationId,
      verses.flatMap((text, index) =>
        text === '' && !printedWith.has(index) && !lost.has(index) ? [osisIdAt(index)] : [],
      ),
    ),
  );
  const pairs = [...printedWith].sort(([a], [b]) => a - b);
  return {
    format: 'translation-text',
    schemaVersion: DATASET_SCHEMA_VERSION,
    versification: versification.id,
    provenance,
    license: manifest.license,
    attribution: manifest.attribution,
    notices,
    translationId,
    verses,
    ...(pairs.length > 0 ? { printedWith: pairs } : {}),
    ...(lost.size > 0 ? { lost: [...lost].sort((a, b) => a - b) } : {}),
  };
}
