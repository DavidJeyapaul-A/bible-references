import type { BookId } from '../../../src/core/bible/books.ts';
import { toOsisId, type VerseIndex } from '../../../src/core/bible/verse-ref.ts';
import { CANONICAL_VERSIFICATION } from '../../../src/core/bible/versification.ts';
import {
  DATASET_SCHEMA_VERSION,
  type DatasetProvenance,
  type ImportNotice,
  type TranslationTextFile,
} from '../../../src/core/datasets/formats.ts';
import type { TranslationId } from '../../../src/core/datasets/ids.ts';
import { getTranslationManifest } from '../../../src/translations/registry.ts';
import { stripByteOrderMark } from '../lib/files.ts';
import { createNotice } from '../lib/notices.ts';
import { omittedVerseNotices } from '../lib/omitted-verses.ts';
import { defectsFor } from '../lib/source-defects.ts';
import { cleanVerseText, editorialNumbersIn } from './ebible-vpl.ts';

/**
 * Importer for a Bible published as one USFM file per book (https://ubsicap.github.io/usfm/), the
 * form volunteer digitisations such as the Tamil Old Version arrive in.
 *
 * Only the plain markers are accepted: a book's `\id` and titles, `\c` for a chapter, `\v` for a
 * verse and `\p` for a paragraph. Anything else — a footnote, a cross-reference, a heading, a word
 * marked as added — is refused rather than guessed at, because each would need a decision about
 * what reaches the reader, and a marker left in the text would be shown to them as scripture.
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

const MARKER_LINE = /^\\([a-z]+\d*)(?:\s+(.*))?$/;
const VERSE = /^(\d+)(?:\s+(.*))?$/;
/** A book's identification and titles: read for the book code, otherwise not shown. */
const HEADER_MARKERS: ReadonlySet<string> = new Set(['id', 'mt', 'mt1', 'mt2', 'mt3']);

/**
 * The edition's own verse number, left in a verse that the digitisers joined to the one before it
 * so that the text fits the KJV numbering — `(43)` in the Tamil Old Version's 1 Samuel 20:42,
 * where the edition has a forty-third verse and the KJV does not. The same kind of editor's note
 * the eBible importer takes out of the Lutherbibel and the Riveduta, in this edition's notation.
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

export function importUsfmBooks(
  books: readonly string[],
  translationId: TranslationId,
  provenance: DatasetProvenance,
): TranslationTextFile {
  // The credit travels in the file: it is served on its own and kept on readers' devices.
  const manifest = getTranslationManifest(translationId);
  const versification = CANONICAL_VERSIFICATION;
  const raw = new Array<string | undefined>(versification.verseCount).fill(undefined);
  const seenBooks = new Set<BookId>();
  /** Verses that ran on past their `\v` line, under a paragraph mark or on a line of their own. */
  const continued = new Set<VerseIndex>();

  books.forEach((text, fileOffset) => {
    const where = (line: number) => `${translationId} book file ${fileOffset + 1}, line ${line}`;
    let book: BookId | undefined;
    let chapter: number | undefined;
    let current: VerseIndex | undefined;
    const appendTo = (index: VerseIndex | undefined, more: string, lineNumber: number) => {
      if (index === undefined) {
        throw new Error(`${where(lineNumber)}: text outside any verse: "${more.slice(0, 60)}".`);
      }
      raw[index] = `${raw[index] ?? ''} ${more}`;
      continued.add(index);
    };
    stripByteOrderMark(text)
      .split(/\r?\n/)
      .forEach((line, lineOffset) => {
        const lineNumber = lineOffset + 1;
        if (line.trim() === '') {
          return;
        }
        const marker = MARKER_LINE.exec(line.trim());
        const tag = marker?.[1];
        const rest = marker?.[2] ?? '';
        if (tag === undefined) {
          // A line with no marker continues the verse above it.
          appendTo(current, line, lineNumber);
          return;
        }
        if (tag === 'id') {
          const code = rest.split(/\s/)[0] ?? '';
          const id = BOOK_IDS_BY_CODE.get(code);
          if (id === undefined) {
            throw new Error(`${where(lineNumber)}: unknown book code "${code}".`);
          }
          if (seenBooks.has(id)) {
            throw new Error(`${where(lineNumber)}: ${id} is in more than one file.`);
          }
          seenBooks.add(id);
          book = id;
          return;
        }
        if (HEADER_MARKERS.has(tag)) {
          return;
        }
        if (book === undefined) {
          throw new Error(`${where(lineNumber)}: \\${tag} before the book's \\id.`);
        }
        if (tag === 'c') {
          chapter = Number(rest);
          current = undefined;
          return;
        }
        if (tag === 'p') {
          // A paragraph mark is layout; text after it on the same line still belongs to the verse
          // it follows — the Old Version's subscription to Habakkuk 3, which the KJV keeps in 3:19.
          if (rest.trim() !== '') {
            appendTo(current, rest, lineNumber);
          }
          return;
        }
        if (tag === 'v') {
          const verse = VERSE.exec(rest);
          if (verse === null || chapter === undefined) {
            throw new Error(`${where(lineNumber)}: malformed verse "${line.slice(0, 80)}".`);
          }
          const ref = { book, chapter, verse: Number(verse[1]) };
          const index = versification.indexOf(ref);
          if (index === undefined) {
            throw new Error(
              `${where(lineNumber)}: ${toOsisId(ref)} is not in the KJV versification.`,
            );
          }
          if (raw[index] !== undefined) {
            throw new Error(`${where(lineNumber)}: duplicate verse ${toOsisId(ref)}.`);
          }
          raw[index] = verse[2] ?? '';
          current = index;
          return;
        }
        throw new Error(
          `${where(lineNumber)}: the marker \\${tag} is not one this importer handles.`,
        );
      });
  });

  const osisIdAt = (index: VerseIndex) => toOsisId(versification.refAt(index));
  const missing = raw.flatMap((text, index) => (text === undefined ? [index] : []));
  if (missing.length > 0) {
    throw new Error(
      `${translationId}: ${missing.length} verses are missing, ` +
        `e.g. ${missing.slice(0, 5).map(osisIdAt).join(', ')}.`,
    );
  }

  const defects = defectsFor(translationId);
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
    const unescaped = sourceText.replace(ENTITY, (entity) => ENTITIES[entity] ?? entity);
    if (unescaped !== sourceText) {
      decoded.push(index);
    }
    if (LEFTOVER_ENTITY.test(unescaped)) {
      throw new Error(`${translationId}: ${osisId} still carries an HTML entity after decoding.`);
    }
    const withoutSourceNumber = unescaped.replace(SOURCE_VERSE_NUMBER, ' ');
    if (withoutSourceNumber !== unescaped) {
      renumbered.push(index);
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
  if (corrected.length > 0) {
    notices.push(
      createNotice(
        'info',
        'Text that is not the translation’s, taken out of these verses: see ' +
          'scripts/data/lib/source-defects.ts for what was removed from each and why.',
        corrected.map(osisIdAt),
      ),
    );
  }
  if (decoded.length > 0) {
    notices.push(
      createNotice(
        'info',
        'HTML entities the digitisation left in the text (such as &quot;) were decoded to the ' +
          'characters they stand for.',
        decoded.map(osisIdAt),
      ),
    );
  }
  if (renumbered.length > 0) {
    notices.push(
      createNotice(
        'info',
        'The edition numbers these verses differently from the KJV numbering used here, and ' +
          'its own number has been removed from the text.',
        renumbered.map(osisIdAt),
      ),
    );
  }
  if (continued.size > 0) {
    notices.push(
      createNotice(
        'info',
        'Text the source sets on a line after the verse is kept with that verse.',
        [...continued].sort((a, b) => a - b).map(osisIdAt),
      ),
    );
  }
  notices.push(
    ...omittedVerseNotices(
      translationId,
      verses.flatMap((text, index) => (text === '' ? [osisIdAt(index)] : [])),
    ),
  );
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
  };
}
