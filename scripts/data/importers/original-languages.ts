import { toOsisId, type VerseIndex } from '../../../src/core/bible/verse-ref.ts';
import { CANONICAL_VERSIFICATION } from '../../../src/core/bible/versification.ts';
import {
  DATASET_SCHEMA_VERSION,
  type DatasetProvenance,
  type ImportNotice,
  type TranslationTextFile,
} from '../../../src/core/datasets/formats.ts';
import { getBook, type BookId } from '../../../src/core/bible/books.ts';
import { getTranslationManifest } from '../../../src/translations/registry.ts';
import { stripByteOrderMark } from '../lib/files.ts';
import { createNotice } from '../lib/notices.ts';
import { omittedVerseNotices } from '../lib/omitted-verses.ts';
import { BOOK_CODES, cleanVerseText } from './ebible-vpl.ts';
import { bookIdsByStepCode } from './stepbible.ts';

/**
 * The Bible in the languages it was written in: the Hebrew Old Testament and the Greek New
 * Testament, as one text in KJV verse numbering.
 *
 * The Hebrew is reassembled from STEPBible's TAHOT, which gives the Leningrad Codex word by word
 * (Westminster Leningrad Codex 4.20, corrected against the codex by Tyndale House) with every
 * word filed under its English verse. That filing is the reason to start from it rather than
 * from a verse-per-line Hebrew Bible: Hebrew numbering parts company with the KJV's in a few
 * hundred verses — Genesis 31:55 is the Hebrew 32:1, a psalm's title is a verse of its own — and
 * TAHOT has already put each word where the KJV counts it.
 *
 * The Greek is the Textus Receptus as eBible.org publishes it, verse per line in KJV numbering:
 * the text the KJV was translated from, so it has every verse the KJV has. STEPBible's own Greek
 * is not used — it follows NA27/NA28, a copyrighted critical edition (see `stepbible.ts`).
 *
 * TAHOT, one word per line, tab-separated:
 *
 *     Gen.31.55(32.1)#01=L   וַ/יַּשְׁכֵּ֨ם   …
 *     Psa.3.0(3.1)#01=L      מִזְמ֥וֹר        …   (verse 0: a psalm's title)
 *
 * `/` separates a word's prefixes and suffixes from its root and `\` separates its punctuation;
 * both are joined back together here. The type after `=` says which text a word is from, and
 * every type is read except `X`: words BHS reconstructs from the Septuagint, which are not in
 * the Hebrew (Genesis 4:8's "let us go into the field").
 */

const TAHOT_ROW = /^([1-3]?[A-Za-z]{2,3})\.(\d+)\.(\d+)(?:\([^)]*\))?#\d+=(\S+)$/;
const VERSE_LINE = /^(\S+) (\d+):(\d+) ?(.*)$/;
const MAQAF = '־';

/** One TAHOT word as it is read: prefixes and suffixes rejoined, a paseq kept apart. */
function hebrewWord(field: string): string {
  return field.replaceAll('/', '').replaceAll('\\׀', ' ׀').replaceAll('\\', '');
}

export interface OriginalLanguageSources {
  /** The TAHOT files, in canonical order. */
  readonly hebrew: readonly string[];
  /** The Greek New Testament, verse per line. */
  readonly greek: string;
}

export function importOriginalLanguages(
  sources: OriginalLanguageSources,
  provenance: DatasetProvenance,
): TranslationTextFile {
  const translationId = 'orig';
  const manifest = getTranslationManifest(translationId);
  const versification = CANONICAL_VERSIFICATION;
  const verses = new Array<string | undefined>(versification.verseCount).fill(undefined);
  const testamentOf = (book: BookId) => getBook(book).testament;

  const stepBooks = bookIdsByStepCode();
  /** KJV verses that begin with a psalm's title, which Hebrew numbers as a verse of its own. */
  const titled = new Set<VerseIndex>();
  /** KJV verses that had words from the Septuagint taken out. */
  const reconstructed = new Set<VerseIndex>();

  sources.hebrew.forEach((text, fileOffset) => {
    stripByteOrderMark(text)
      .split(/\r?\n/)
      .forEach((line, lineOffset) => {
        const [reference = '', word = ''] = line.split('\t');
        const match = TAHOT_ROW.exec(reference);
        if (match === null) {
          // The files open with pages of notes and column headings; only word rows match.
          return;
        }
        const where = `TAHOT file ${String(fileOffset + 1)}, line ${String(lineOffset + 1)}`;
        const [, code = '', chapter = '', verse = '', type = ''] = match;
        const book = stepBooks.get(code);
        if (book === undefined || testamentOf(book) !== 'OT') {
          throw new Error(`${where}: "${code}" is not a book of the Old Testament.`);
        }
        // A psalm's title is verse 0 here, and the opening of verse 1 in the KJV.
        const verseNumber = Number(verse) === 0 ? 1 : Number(verse);
        const index = versification.indexOf({ book, chapter: Number(chapter), verse: verseNumber });
        if (index === undefined) {
          throw new Error(`${where}: ${reference} is not in the KJV versification.`);
        }
        if (type.startsWith('X')) {
          reconstructed.add(index);
          return;
        }
        if (Number(verse) === 0) {
          titled.add(index);
        }
        const before = verses[index];
        const after = hebrewWord(word);
        verses[index] =
          before === undefined ? after : `${before}${before.endsWith(MAQAF) ? '' : ' '}${after}`;
      });
  });

  const booksByCode = new Map(Object.entries(BOOK_CODES).map(([id, code]) => [code, id as BookId]));
  stripByteOrderMark(sources.greek)
    .split(/\r?\n/)
    .forEach((line, offset) => {
      if (line.trim() === '') {
        return;
      }
      const where = `Greek line ${String(offset + 1)}`;
      const match = VERSE_LINE.exec(line);
      const book = booksByCode.get(match?.[1] ?? '');
      if (match === null || book === undefined) {
        throw new Error(`${where}: unrecognized format: "${line.slice(0, 80)}".`);
      }
      if (testamentOf(book) !== 'NT') {
        throw new Error(`${where}: ${book} is not a book of the New Testament.`);
      }
      const ref = { book, chapter: Number(match[2]), verse: Number(match[3]) };
      const index = versification.indexOf(ref);
      if (index === undefined) {
        throw new Error(`${where}: ${toOsisId(ref)} is not in the KJV versification.`);
      }
      if (verses[index] !== undefined) {
        throw new Error(`${where}: duplicate verse ${toOsisId(ref)}.`);
      }
      verses[index] = match[4] ?? '';
    });

  const osisIdAt = (index: VerseIndex) => toOsisId(versification.refAt(index));
  const missing = verses.flatMap((text, index) => (text === undefined ? [index] : []));
  if (missing.length > 0) {
    throw new Error(
      `${translationId}: ${String(missing.length)} verses are missing, ` +
        `e.g. ${missing.slice(0, 5).map(osisIdAt).join(', ')}.`,
    );
  }
  const complete = verses.map((text = '') => cleanVerseText(text));

  const sorted = (indices: ReadonlySet<VerseIndex>) =>
    [...indices].sort((a, b) => a - b).map(osisIdAt);
  const notices: ImportNotice[] = [];
  if (titled.size > 0) {
    notices.push(
      createNotice(
        'info',
        'Psalm titles, which Hebrew numbers as verses of their own, open verse 1 as the KJV ' +
          'numbers them.',
        sorted(titled),
      ),
    );
  }
  if (reconstructed.size > 0) {
    notices.push(
      createNotice(
        'info',
        'Words STEPBible marks as reconstructed from the Septuagint (type X) are left out of ' +
          'these verses: they are not in the Hebrew.',
        sorted(reconstructed),
      ),
    );
  }
  notices.push(
    ...omittedVerseNotices(
      translationId,
      complete.flatMap((text, index) => (text === '' ? [osisIdAt(index)] : [])),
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
    verses: complete,
  };
}
