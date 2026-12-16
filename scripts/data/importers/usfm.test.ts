import { describe, expect, it } from 'vitest';
import { BOOKS } from '../../../src/core/bible/books.ts';
import { KJV_CHAPTER_VERSE_COUNTS } from '../../../src/core/bible/kjv-versification.ts';
import { PROVENANCE, verseIndex } from '../../../src/test-utils/fixtures.ts';
import { importUsfmBooks, USFM_BOOK_CODES } from './usfm.ts';

/**
 * A complete Bible as one USFM file per book. `transform` may rewrite or drop (return `null`)
 * lines. Genesis 4:1 carries the slash `source-defects.ts` lists for the Tamil Old Version, which
 * is the translation these tests import as, so that its correction applies.
 */
function createBooks(transform: (line: string) => string | null = (line) => line): string[] {
  return BOOKS.map((book) => {
    const code = USFM_BOOK_CODES[book.id];
    const lines = [`\\id ${code} Test`, `\\mt1 ${book.name}`];
    KJV_CHAPTER_VERSE_COUNTS[book.id].forEach((verseCount, chapterOffset) => {
      const chapter = chapterOffset + 1;
      lines.push(`\\c ${String(chapter)}`, '\\p');
      for (let verse = 1; verse <= verseCount; verse += 1) {
        const slash = book.id === 'Gen' && chapter === 4 && verse === 1 ? '/' : '';
        lines.push(
          `\\v ${String(verse)} ${slash}Text of ${code} ${String(chapter)}:${String(verse)}.`,
        );
      }
    });
    return lines
      .map(transform)
      .filter((line) => line !== null)
      .join('\n');
  });
}

const importBooks = (books: readonly string[]) => importUsfmBooks(books, 'tamov', PROVENANCE);

/** Replaces the one line that starts with `start`, in whichever book it is. */
const replacing = (start: string, replacement: string | null) => (line: string) =>
  line.startsWith(start) ? replacement : line;

describe('importUsfmBooks', () => {
  it('imports every verse in canonical order', () => {
    const file = importBooks(createBooks());
    expect(file).toMatchObject({
      format: 'translation-text',
      translationId: 'tamov',
      versification: 'kjv',
      provenance: PROVENANCE,
    });
    expect(file.verses).toHaveLength(31102);
    expect(file.verses[0]).toBe('Text of GEN 1:1.');
    expect(file.verses[verseIndex('Ps', 23, 1)]).toBe('Text of PSA 23:1.');
    expect(file.verses.at(-1)).toBe('Text of REV 22:21.');
  });

  it('reads a book by its \\id, not by its place in the list', () => {
    const books = createBooks();
    const [genesis, exodus, ...rest] = books;
    const file = importBooks([exodus ?? '', genesis ?? '', ...rest]);
    expect(file.verses[0]).toBe('Text of GEN 1:1.');
  });

  it('accepts a byte order mark and Windows line endings', () => {
    const books = createBooks().map((book, index) =>
      index === 0 ? `\uFEFF${book.replaceAll('\n', '\r\n')}` : book,
    );
    expect(importBooks(books).verses[0]).toBe('Text of GEN 1:1.');
  });

  it('carries the licence and credit from the registry', () => {
    const file = importBooks(createBooks());
    expect(file.license?.name).toBe('Public domain in India');
    expect(file.attribution).toContain('சத்திய வேதாகமம்');
  });

  it('tidies spacing the way every other importer does', () => {
    const file = importBooks(
      createBooks(replacing('\\v 2 Text of GEN 1:2.', '\\v 2 In  the beginning :God   ')),
    );
    expect(file.verses[1]).toBe('In the beginning: God');
  });

  describe('text set after a verse', () => {
    it('keeps text after a paragraph mark with the verse before it', () => {
      const file = importBooks(
        createBooks((line) =>
          line === '\\v 19 Text of HAB 3:19.'
            ? `${line}\n\\p To the chief singer on my stringed instruments.`
            : line,
        ),
      );
      expect(file.verses[verseIndex('Hab', 3, 19)]).toBe(
        'Text of HAB 3:19. To the chief singer on my stringed instruments.',
      );
      expect(file.notices).toContainEqual(
        expect.objectContaining({ count: 1, examples: ['Hab.3.19'] }),
      );
    });

    it('keeps a line with no marker with the verse above it', () => {
      const file = importBooks(
        createBooks((line) => (line === '\\v 1 Text of JHN 3:1.' ? `${line}\ncontinued` : line)),
      );
      expect(file.verses[verseIndex('John', 3, 1)]).toBe('Text of JHN 3:1. continued');
    });

    it('refuses text that belongs to no verse', () => {
      const books = createBooks((line) => (line === '\\c 1' ? '\\c 1\nstray words' : line));
      expect(() => importBooks(books)).toThrow(/text outside any verse: "stray words"/);
    });
  });

  describe('the shape of a book', () => {
    it('refuses a book code it does not know', () => {
      expect(() => importBooks(createBooks(replacing('\\id GEN', '\\id XYZ')))).toThrow(
        /unknown book code "XYZ"/,
      );
    });

    it('refuses a book given twice', () => {
      expect(() => importBooks(createBooks(replacing('\\id EXO', '\\id GEN')))).toThrow(
        /Gen is in more than one file/,
      );
    });

    it('refuses a chapter before the book says which it is', () => {
      const books = createBooks((line) => (line.startsWith('\\id GEN') ? null : line));
      expect(() => importBooks(books)).toThrow(/\\c before the book's \\id/);
    });

    it('refuses a verse with no number', () => {
      expect(() => importBooks(createBooks(replacing('\\v 1 Text of GEN 1:1.', '\\v x')))).toThrow(
        /malformed verse/,
      );
    });

    it('refuses a verse the KJV does not number', () => {
      const books = createBooks((line) =>
        line === '\\v 14 Text of 3JN 1:14.' ? `${line}\n\\v 15 Peace.` : line,
      );
      expect(() => importBooks(books)).toThrow(/3John\.1\.15 is not in the KJV versification/);
    });

    it('refuses a verse given twice', () => {
      expect(() =>
        importBooks(createBooks(replacing('\\v 2 Text of GEN 1:2.', '\\v 1 again'))),
      ).toThrow(/duplicate verse Gen\.1\.1/);
    });

    it('refuses a marker it does not handle, rather than showing it as scripture', () => {
      expect(() =>
        importBooks(createBooks(replacing('\\v 2 Text of GEN 1:2.', '\\s1 A heading'))),
      ).toThrow(/the marker \\s1 is not one this importer handles/);
    });

    it('refuses markup inside a verse', () => {
      expect(() =>
        importBooks(
          createBooks(replacing('\\v 2 Text of GEN 1:2.', '\\v 2 Text \\f + a note\\f* here.')),
        ),
      ).toThrow(/Gen\.1\.2 carries USFM markup/);
    });

    it('refuses an incomplete text', () => {
      expect(() => importBooks(createBooks(replacing('\\v 2 Text of GEN 1:2.', null)))).toThrow(
        /1 verses are missing, e\.g\. Gen\.1\.2/,
      );
    });

    it('refuses a blank verse the manuscripts do not explain', () => {
      expect(() =>
        importBooks(createBooks(replacing('\\v 21 Text of MAT 17:21.', '\\v 21'))),
      ).toThrow(/Matt\.17\.21/);
    });
  });

  describe('what the digitisation left behind', () => {
    it('decodes HTML entities, and says where', () => {
      const file = importBooks(
        createBooks(
          replacing('\\v 3 Text of PSA 2:3.', '\\v 3 &quot;Let us break&quot; &#39;x&#39; &amp;'),
        ),
      );
      expect(file.verses[verseIndex('Ps', 2, 3)]).toBe(`"Let us break" 'x' &`);
      expect(file.notices).toContainEqual(
        expect.objectContaining({ count: 1, examples: ['Ps.2.3'] }),
      );
    });

    it('refuses an entity it does not know, rather than shipping it', () => {
      expect(() =>
        importBooks(createBooks(replacing('\\v 3 Text of PSA 2:3.', '\\v 3 a &nbsp; b'))),
      ).toThrow(/Ps\.2\.3 still carries an HTML entity/);
    });

    it('takes out the edition’s own verse number from a verse joined to fit the KJV', () => {
      const file = importBooks(
        createBooks(
          replacing('\\v 42 Text of 1SA 20:42.', '\\v 42 Go in peace. (43) And he arose.'),
        ),
      );
      expect(file.verses[verseIndex('1Sam', 20, 42)]).toBe('Go in peace. And he arose.');
      expect(file.notices).toContainEqual(
        expect.objectContaining({
          message: expect.stringContaining('its own number has been removed') as unknown,
          examples: ['1Sam.20.42'],
        }),
      );
    });

    it('refuses a number in brackets it does not recognise as a verse number', () => {
      expect(() =>
        importBooks(createBooks(replacing('\\v 5 Text of PSA 127:5.', '\\v 5 a [6] b'))),
      ).toThrow(/Ps\.127\.5 still carries \[6\]/);
    });

    it('takes out what source-defects.ts lists, and says so', () => {
      const file = importBooks(createBooks());
      expect(file.verses[verseIndex('Gen', 4, 1)]).toBe('Text of GEN 4:1.');
      expect(file.notices).toContainEqual(
        expect.objectContaining({ count: 1, examples: ['Gen.4.1'] }),
      );
    });

    it('refuses to build once a correction matches nothing', () => {
      const books = createBooks((line) => line.replace('/Text of GEN 4:1.', 'Text of GEN 4:1.'));
      expect(() => importBooks(books)).toThrow(/1 correction\(s\) in source-defects\.ts matched/);
    });
  });
});
