import { describe, expect, it } from 'vitest';
import { BOOKS } from '../../../src/core/bible/books.ts';
import { CANONICAL_VERSIFICATION } from '../../../src/core/bible/versification.ts';
import { PROVENANCE, verseIndex } from '../../../src/test-utils/fixtures.ts';
import { BOOK_CODES } from './ebible-vpl.ts';
import { importOriginalLanguages } from './original-languages.ts';
import { STEP_BOOK_CODES } from './stepbible.ts';

/** TAHOT rows for every Old Testament verse, one word each; `transform` may rewrite or drop. */
function hebrewRows(transform: (row: string) => string | null = (row) => row): string {
  const rows = [
    'TAHOT Gen-Mal - notes and headings the importer skips',
    'Eng (Heb) Ref & Type\tHebrew',
  ];
  for (const book of BOOKS.filter(({ testament }) => testament === 'OT')) {
    const range = CANONICAL_VERSIFICATION.bookRange(book.id);
    const code = STEP_BOOK_CODES[book.ordinal] ?? '';
    for (let index = range.start; index <= range.end; index += 1) {
      const ref = CANONICAL_VERSIFICATION.refAt(index);
      rows.push(`${code}.${String(ref.chapter)}.${String(ref.verse)}#01=L\tמִלָּה\tmil.Lah`);
    }
  }
  return rows
    .map(transform)
    .filter((row) => row !== null)
    .join('\n');
}

/** The Greek New Testament, verse per line; `transform` may rewrite or drop lines. */
function greekLines(transform: (line: string) => string | null = (line) => line): string {
  const lines: string[] = [];
  for (const book of BOOKS.filter(({ testament }) => testament === 'NT')) {
    const range = CANONICAL_VERSIFICATION.bookRange(book.id);
    for (let index = range.start; index <= range.end; index += 1) {
      const ref = CANONICAL_VERSIFICATION.refAt(index);
      lines.push(`${BOOK_CODES[book.id]} ${String(ref.chapter)}:${String(ref.verse)} λόγος.`);
    }
  }
  return `\uFEFF${lines
    .map(transform)
    .filter((line) => line !== null)
    .join('\r\n')}\r\n`;
}

const build = (hebrew = hebrewRows(), greek = greekLines()) =>
  importOriginalLanguages({ hebrew: [hebrew], greek }, PROVENANCE);

/** Rewrites the one row or line that starts with `start`. */
const replacing = (start: string, replacement: string | null) => (line: string) =>
  line.startsWith(start) ? replacement : line;

describe('importOriginalLanguages', () => {
  it('fills every verse: the Old Testament in Hebrew, the New in Greek', () => {
    const file = build();
    expect(file).toMatchObject({ format: 'translation-text', translationId: 'orig' });
    expect(file.verses).toHaveLength(31102);
    expect(file.verses[0]).toBe('מִלָּה');
    expect(file.verses[verseIndex('Matt', 1, 1)]).toBe('λόγος.');
    expect(file.verses.at(-1)).toBe('λόγος.');
    expect(file.license?.name).toBe('CC BY 4.0');
  });

  it('rejoins a word’s prefixes and suffixes, and its punctuation', () => {
    const file = build(
      hebrewRows(
        replacing(
          'Gen.1.1#01',
          ['Gen.1.1#01=L\tבְּ/רֵאשִׁ֖ית', 'Gen.1.1#02=L\tאֵ֥ת', 'Gen.1.1#03=L\tהָ/אָֽרֶץ\\׃'].join(
            '\n',
          ),
        ),
      ),
    );
    expect(file.verses[0]).toBe('בְּרֵאשִׁ֖ית אֵ֥ת הָאָֽרֶץ׃');
  });

  it('runs words joined by a maqaf together, and keeps a paseq apart from its word', () => {
    const file = build(
      hebrewRows(
        replacing(
          'Gen.1.2#01',
          ['Gen.1.2#01=L\tעַל\\־', 'Gen.1.2#02=L\tפְּנֵ֤י\\׀', 'Gen.1.2#03=L\tתְה֑וֹם'].join('\n'),
        ),
      ),
    );
    expect(file.verses[1]).toBe('עַל־פְּנֵ֤י ׀ תְה֑וֹם');
  });

  it('opens verse 1 with a psalm’s title, which Hebrew numbers as a verse of its own', () => {
    const file = build(
      hebrewRows(
        replacing(
          'Psa.3.1#01',
          ['Psa.3.0(3.1)#01=L\tמִזְמ֥וֹר', 'Psa.3.1(3.2)#01=L\tיְ֭הוָה'].join('\n'),
        ),
      ),
    );
    expect(file.verses[verseIndex('Ps', 3, 1)]).toBe('מִזְמ֥וֹר יְ֭הוָה');
    expect(file.notices).toContainEqual(
      expect.objectContaining({ count: 1, examples: ['Ps.3.1'] }),
    );
  });

  it('leaves out what is reconstructed from the Septuagint, and says where', () => {
    const file = build(
      hebrewRows((row) => (row.startsWith('Gen.4.8#01') ? `${row}\nGen.4.8#0101=X\tנֵלְכָה` : row)),
    );
    expect(file.verses[verseIndex('Gen', 4, 8)]).toBe('מִלָּה');
    expect(file.notices).toContainEqual(
      expect.objectContaining({ count: 1, examples: ['Gen.4.8'] }),
    );
  });

  it('refuses a New Testament book among the Hebrew', () => {
    expect(() =>
      build(hebrewRows((row) => (row.startsWith('Gen.1.1#') ? `${row}\nMat.1.1#01=L\tx` : row))),
    ).toThrow(/"Mat" is not a book of the Old Testament/);
  });

  it('refuses a Hebrew verse the KJV does not number', () => {
    expect(() => build(hebrewRows(replacing('Gen.1.1#01', 'Gen.1.99#01=L\tx')))).toThrow(
      /Gen\.1\.99#01=L is not in the KJV versification/,
    );
  });

  it('refuses an Old Testament book among the Greek', () => {
    expect(() => build(undefined, greekLines(replacing('MAT 1:1 ', 'GEN 1:1 λόγος.')))).toThrow(
      /Gen is not a book of the New Testament/,
    );
  });

  it('refuses a Greek line it cannot read', () => {
    expect(() => build(undefined, greekLines(replacing('MAT 1:1 ', 'nonsense')))).toThrow(
      /unrecognized format/,
    );
  });

  it('refuses a Greek verse the KJV does not number', () => {
    expect(() =>
      build(
        undefined,
        greekLines((line) => (line.startsWith('3JO 1:14 ') ? `${line}\r\n3JO 1:15 x` : line)),
      ),
    ).toThrow(/3John\.1\.15 is not in the KJV versification/);
  });

  it('refuses a Greek verse given twice', () => {
    expect(() =>
      build(
        undefined,
        greekLines((line) => (line.startsWith('MAT 1:2 ') ? `${line}\r\nMAT 1:2 x` : line)),
      ),
    ).toThrow(/duplicate verse Matt\.1\.2/);
  });

  it('refuses an incomplete text', () => {
    expect(() => build(hebrewRows(replacing('Gen.1.2#01', null)))).toThrow(
      /1 verses are missing, e\.g\. Gen\.1\.2/,
    );
  });
});
