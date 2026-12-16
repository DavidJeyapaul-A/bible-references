import { describe, expect, it } from 'vitest';
import { BOOKS } from '../../../src/core/bible/books.ts';
import { KJV_CHAPTER_VERSE_COUNTS } from '../../../src/core/bible/kjv-versification.ts';
import { PROVENANCE, verseIndex } from '../../../src/test-utils/fixtures.ts';
import type { VerseMap } from '../lib/verse-maps.ts';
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

/** Imports with a verse map of the test's own, the rest of it empty. */
const withMap = (map: Partial<VerseMap>, books: readonly string[] = createBooks()) =>
  importUsfmBooks(books, 'tamov', PROVENANCE, {
    markers: [],
    renumbered: [],
    together: [],
    because: '',
    ...map,
  });

/** Applies `transform` only inside the book whose USFM code is `code`. */
const inBook = (code: string, transform: (line: string) => string | null) => {
  let book = '';
  return (line: string) => {
    if (line.startsWith('\\id ')) {
      book = line.split(' ')[1] ?? '';
    }
    return book === code ? transform(line) : line;
  };
};

/** Every verse's text replaced by words with no digits in them, for the digit-handling rules. */
const wordsOnly = (line: string) =>
  line.startsWith('\\v ') ? line.replace(/^(\\v \d+ \/?).*$/, '$1ಪದಗಳು.') : line;

/** Adds `extra` after the one line that is `line`, in whichever book it is. */
const after = (line: string, extra: string) => (candidate: string) =>
  candidate === line ? `${candidate}\n${extra}` : candidate;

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
        createBooks((line) =>
          line === '\\v 1 Text of JHN 3:1.' || line === '\\v 1 Text of GEN 2:1.'
            ? `${line}\ncontinued`
            : line,
        ),
      );
      expect(file.verses[verseIndex('John', 3, 1)]).toBe('Text of JHN 3:1. continued');
      expect(file.notices).toContainEqual(
        expect.objectContaining({ examples: ['Gen.2.1', 'John.3.1'] }),
      );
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
        importBooks(createBooks(replacing('\\v 2 Text of GEN 1:2.', '\\v 2 x \\tr a row'))),
      ).toThrow(/the marker \\tr is not one this importer handles/);
    });

    it('refuses a backslash with no marker after it, unless the verse map has read it', () => {
      expect(() =>
        importBooks(createBooks(replacing('\\v 2 Text of GEN 1:2.', '\\v 2 Text \\ here.'))),
      ).toThrow(/a backslash with no marker after it, in Gen\.1\.2/);
    });

    it('takes a second \\id for the same book in its stride', () => {
      const books = createBooks(after('\\id GEN Test', '\\id GEN - with a description'));
      expect(importBooks(books).verses[0]).toBe('Text of GEN 1:1.');
    });

    it('refuses one file holding two books', () => {
      const books = createBooks(after('\\id GEN Test', '\\id EXO'));
      expect(() => importBooks(books)).toThrow(/Exod is in more than one file/);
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

  describe('what is not verse text', () => {
    it('leaves out headings and cross-references between verses, and counts them', () => {
      const file = importBooks(
        createBooks(
          after('\\v 1 Text of GEN 1:1.', '\\s1 The creation\n\\r (John 1.1)\n\\ms Book one'),
        ),
      );
      expect(file.verses[0]).toBe('Text of GEN 1:1.');
      expect(file.notices).toContainEqual(expect.objectContaining({ examples: ['3 headings'] }));
    });

    it('leaves out a footnote, and keeps the words after it', () => {
      const file = importBooks(
        createBooks(
          replacing(
            '\\v 2 Text of GEN 1:2.',
            '\\v 2 Waters \\f + \\fr 1.2 \\ft or, deep\\f* moved.',
          ),
        ),
      );
      expect(file.verses[1]).toBe('Waters moved.');
    });

    it('refuses a footnote that runs past the end of its line', () => {
      const books = createBooks(replacing('\\v 2 Text of GEN 1:2.', '\\v 2 Waters \\f + a note'));
      expect(() => importBooks(books)).toThrow(/a footnote runs past the end of its line/);
    });

    it('keeps "Selah" and drops the markers it is set in', () => {
      const file = importBooks(
        createBooks(replacing('\\v 2 Text of PSA 3:2.', '\\v 2 Many there be. \\qs Selah.\\qs*')),
      );
      expect(file.verses[verseIndex('Ps', 3, 2)]).toBe('Many there be. Selah.');
    });

    it('opens verse 1 with a psalm’s title, as the KJV prints it', () => {
      const file = importBooks(createBooks(inBook('PSA', after('\\c 3', '\\d A Psalm of David.'))));
      expect(file.verses[verseIndex('Ps', 3, 1)]).toBe('A Psalm of David. Text of PSA 3:1.');
    });
  });

  describe('verse numbers as hand-typed files have them', () => {
    it('reads a number run into the marker or into the first word', () => {
      const file = importBooks(
        createBooks((line) =>
          line === '\\v 2 Text of GEN 1:2.'
            ? '\\v2 Two.'
            : line === '\\v 3 Text of GEN 1:3.'
              ? '\\v 3Three.'
              : line,
        ),
      );
      expect(file.verses.slice(1, 3)).toEqual(['Two.', 'Three.']);
    });

    it('reads a range typed with spaces or a comma, and marks the second verse printed with the first', () => {
      const file = importBooks(
        createBooks((line) =>
          line === '\\v 2 Text of GEN 1:2.'
            ? '\\v 2 -3 Two and three.'
            : line === '\\v 3 Text of GEN 1:3.'
              ? null
              : line === '\\v 5 Text of GEN 1:5.'
                ? '\\v 5,6 Five and six.'
                : line === '\\v 6 Text of GEN 1:6.'
                  ? null
                  : line,
        ),
      );
      expect(file.verses.slice(1, 6)).toEqual([
        'Two and three.',
        '',
        'Text of GEN 1:4.',
        'Five and six.',
        '',
      ]);
      expect(file.printedWith).toEqual([
        [2, 1],
        [5, 4],
      ]);
    });

    it('reads a number typed in the script’s own digits', () => {
      const books = createBooks((line) =>
        line === '\\v 30 Text of GEN 31:30.' ? '\\v 3೦ Thirty.' : line,
      );
      expect(importBooks(books).verses[verseIndex('Gen', 31, 30)]).toBe('Thirty.');
    });

    it('reads a marker typed with a capital, a space or no "v", and counts them', () => {
      const file = importBooks(
        createBooks((line) =>
          line === '\\v 2 Text of GEN 1:2.'
            ? '\\ v 2 Two.\n\\P'
            : line === '\\v 3 Text of GEN 1:3.'
              ? '\\3 Three.'
              : line,
        ),
      );
      expect(file.verses.slice(1, 3)).toEqual(['Two.', 'Three.']);
      expect(file.notices).toContainEqual(expect.objectContaining({ examples: ['3 markers'] }));
    });

    it('reads a verse marker that lost its backslash after a paragraph mark', () => {
      const file = importBooks(createBooks(replacing('\\v 2 Text of GEN 1:2.', '\\p v 2 Two.')));
      expect(file.verses[1]).toBe('Two.');
    });

    it('reads a bare number after a poetry mark as a verse only when it is the next one', () => {
      const file = importBooks(
        createBooks((line) =>
          line === '\\v 2 Text of GEN 1:2.'
            ? '\\q1 2 Two.'
            : line === '\\v 3 Text of GEN 1:3.'
              ? '\\v 3 Three.\n\\q1 40 days.'
              : line,
        ),
      );
      expect(file.verses.slice(1, 3)).toEqual(['Two.', 'Three. 40 days.']);
    });

    it('does not take a numbered heading before a chapter’s first verse for a verse', () => {
      const books = createBooks(inBook('GEN', after('\\c 2', '\\p 1 The seventh day')));
      expect(() => importBooks(books)).toThrow(/text outside any verse: "1 The seventh day"/);
    });

    it('refuses a range that is not a run of new verses', () => {
      const books = createBooks(replacing('\\v 3 Text of GEN 1:3.', '\\v 1-3 Again.'));
      expect(() => importBooks(books)).toThrow(/duplicate verse Gen\.1\.1/);
      const overlapping = createBooks((line) =>
        line === '\\v 2 Text of GEN 1:2.'
          ? null
          : line === '\\v 3 Text of GEN 1:3.'
            ? `${line}\n\\v 2-3 Two.`
            : line,
      );
      expect(() => importBooks(overlapping)).toThrow(/"\\v 2-3" is not a run of new verses/);
    });
  });

  describe('the verse map', () => {
    it('reads a verse number the digitisation has wrong as the one the edition prints', () => {
      const file = withMap(
        { markers: [{ chapter: 'Gen.1', after: '1', wrote: '3', means: '2' }] },
        createBooks(replacing('\\v 2 Text of GEN 1:2.', '\\v 3 Two.')).map((book) =>
          book.replace('\\v 3 Text of GEN 1:3.', '\\v 3 Three.'),
        ),
      );
      expect(file.verses.slice(1, 3)).toEqual(['Two.', 'Three.']);
      expect(file.notices).toContainEqual(expect.objectContaining({ examples: ['Gen.1.3'] }));
    });

    it('joins the second half of a split verse back onto the first', () => {
      const file = withMap(
        { markers: [{ chapter: 'Gen.1', after: '2', wrote: '', means: '2' }] },
        createBooks(after('\\v 2 Text of GEN 1:2.', '\\v and the rest of it.')),
      );
      expect(file.verses[1]).toBe('Text of GEN 1:2. and the rest of it.');
    });

    it('renumbers a run of verses the edition numbers on from elsewhere', () => {
      const books = createBooks((line) =>
        line === '\\v 32 Text of DEU 12:32.'
          ? null
          : line === '\\v 1 Text of DEU 13:1.'
            ? '\\v 1 Twelve thirty-two.\n\\v 2 Thirteen one.'
            : line.startsWith('\\v ') && line.includes('DEU 13:')
              ? line.replace(
                  /\\v (\d+) /,
                  (_, verse: string) => `\\v ${String(Number(verse) + 1)} `,
                )
              : line,
      );
      const file = withMap(
        {
          renumbered: [
            { from: 'Deut.13.1', through: 'Deut.13.1', to: 'Deut.12.32' },
            { from: 'Deut.13.2', through: 'Deut.13.19', to: 'Deut.13.1' },
          ],
        },
        books,
      );
      expect(file.verses[verseIndex('Deut', 12, 32)]).toBe('Twelve thirty-two.');
      expect(file.verses[verseIndex('Deut', 13, 1)]).toBe('Thirteen one.');
      expect(file.verses[verseIndex('Deut', 13, 2)]).toBe('Text of DEU 13:2.');
    });

    it('keeps a passage printed as one under its first verse, across a chapter if need be', () => {
      const books = createBooks((line) =>
        line === '\\v 25 Text of EXO 7:25.'
          ? null
          : line === '\\v 1 Text of EXO 8:1.'
            ? '\\v 1 Seven days, and then.'
            : line,
      );
      const file = withMap({ together: [{ first: 'Exod.7.25', last: 'Exod.8.1' }] }, books);
      expect(file.verses[verseIndex('Exod', 7, 25)]).toBe('Seven days, and then.');
      expect(file.verses[verseIndex('Exod', 8, 1)]).toBe('');
      expect(file.printedWith).toContainEqual([
        verseIndex('Exod', 8, 1),
        verseIndex('Exod', 7, 25),
      ]);
    });

    it('keeps the pieces of a passage in the order the edition prints them, numbered as they are', () => {
      const books = createBooks((line) =>
        line === '\\v 2 Text of EXO 1:2.'
          ? '\\v 2-4 Dan.'
          : line === '\\v 4 Text of EXO 1:4.'
            ? null
            : line,
      );
      const file = withMap({ together: [{ first: 'Exod.1.1', last: 'Exod.1.5' }] }, books);
      expect(file.verses[verseIndex('Exod', 1, 1)]).toBe(
        'Text of EXO 1:1. Dan. Text of EXO 1:3. Text of EXO 1:5.',
      );
    });

    it('refuses a marker that reaches out of the passage it is in', () => {
      const books = createBooks(replacing('\\v 5 Text of EXO 1:5.', '\\v 5-6 Five.')).map((book) =>
        book.replace('\\v 6 Text of EXO 1:6.\n', ''),
      );
      expect(() => withMap({ together: [{ first: 'Exod.1.1', last: 'Exod.1.5' }] }, books)).toThrow(
        /reaches past the passage at Exod\.1\.1/,
      );
    });

    it('marks a verse the digitisation has no words for as lost, not omitted', () => {
      const file = withMap(
        { lost: ['Isa.53.5', 'Isa.53.4'] },
        createBooks((line) =>
          line === '\\v 4 Text of ISA 53:4.'
            ? '\\v 4'
            : line === '\\v 5 Text of ISA 53:5.'
              ? '\\v 5'
              : line,
        ),
      );
      expect(file.verses[verseIndex('Isa', 53, 4)]).toBe('');
      expect(file.lost).toEqual([verseIndex('Isa', 53, 4), verseIndex('Isa', 53, 5)]);
      expect(() => withMap({ lost: ['Isa.53.4'] })).toThrow(
        /listed as lost in verse-maps\.ts but has text/,
      );
    });

    it('reads a loose backslash as the start of a heading, or drops it before words of the verse', () => {
      const books = createBooks((line) =>
        line === '\\v 2 Text of GEN 1:2.'
          ? '\\v 2 Two. \\ A heading typed without its marker'
          : line === '\\v 3 Text of GEN 1:3.'
            ? '\\v 3 Three, \\ and more.'
            : line,
      );
      const file = withMap(
        {
          loose: [
            { verse: 'Gen.1.2', is: 'heading' },
            { verse: 'Gen.1.3', is: 'text' },
          ],
        },
        books,
      );
      expect(file.verses.slice(1, 3)).toEqual(['Two.', 'Three, and more.']);
    });

    it('leaves out a heading set as plain text before a chapter’s first verse, when listed', () => {
      const books = createBooks(inBook('GEN', after('\\c 2', '\\p The seventh day')));
      expect(
        withMap({ loose: [{ verse: 'Gen.2.0', is: 'heading' }] }, books).verses[
          verseIndex('Gen', 2, 1)
        ],
      ).toBe('Text of GEN 2:1.');
    });

    it('repairs markup, and refuses a repair that changes a word', () => {
      // In the script the repairs are for: the check guards the scripture's own letters, and
      // markers are spelled in Latin ones.
      const books = createBooks(replacing('\\v 2 Text of GEN 1:2.', '\\v 2 ಒಂದು. 3 ಎರಡು.')).map(
        (book) => book.replace('\\v 3 Text of GEN 1:3.\n', ''),
      );
      const file = withMap(
        { repairs: [{ find: 'ಒಂದು. 3 ಎರಡು.', replace: 'ಒಂದು.\n\\v 3 ಎರಡು.' }] },
        books,
      );
      expect(file.verses.slice(1, 3)).toEqual(['ಒಂದು.', 'ಎರಡು.']);
      expect(() =>
        withMap({ repairs: [{ find: 'ಒಂದು. 3 ಎರಡು.', replace: 'ಒಂದು.\n\\v 3 ಮೂರು.' }] }, books),
      ).toThrow(/changes the words, not only the markup/);
      expect(() => withMap({ repairs: [{ find: 'Nowhere', replace: 'Nowhere' }] })).toThrow(
        /matches 0 places, not one/,
      );
    });

    it('removes a line typed twice, and only a true copy', () => {
      const books = createBooks((line) =>
        line === '\\v 2 Text of GEN 1:2.'
          ? '\\v 2ನೆರಳಿನಂತೆ.\n\\v 2 ನೆರಳಿನಂತೆ.'
          : line === '\\v 3 Text of GEN 1:3.'
            ? '\\v 3ಒಂದು.\n\\v 4 ಎರಡು.'
            : line === '\\v 4 Text of GEN 1:4.'
              ? null
              : line,
      );
      const file = withMap(
        { repairs: [{ find: '\\v 2ನೆರಳಿನಂತೆ.\n', replace: '', removesRepeat: true }] },
        books,
      );
      expect(file.verses[1]).toBe('ನೆರಳಿನಂತೆ.');
      expect(() =>
        withMap({ repairs: [{ find: '\\v 3ಒಂದು.\n', replace: '', removesRepeat: true }] }, books),
      ).toThrow(/changes the words/);
    });

    it('refuses an entry that matched nothing', () => {
      expect(() =>
        withMap({ markers: [{ chapter: 'Gen.1', after: '1', wrote: '9', means: '2' }] }),
      ).toThrow(/1 entry in verse-maps\.ts matched nothing \(Gen\.1\|1\|9\)/);
      expect(() =>
        withMap({
          renumbered: [{ from: 'Gen.50.27', through: 'Gen.50.27', to: 'Gen.50.26' }],
          loose: [{ verse: 'Gen.1.5', is: 'text' }],
        }),
      ).toThrow(/2 entries in verse-maps\.ts matched nothing/);
    });

    it('refuses entries that do not describe verses', () => {
      expect(() => withMap({ together: [{ first: 'Gen.1.2', last: 'Gen.1.1' }] })).toThrow(
        /two verses or more/,
      );
      expect(() =>
        withMap({
          together: [
            { first: 'Gen.1.1', last: 'Gen.1.3' },
            { first: 'Gen.1.3', last: 'Gen.1.4' },
          ],
        }),
      ).toThrow(/Gen\.1\.3 is in two passages/);
      expect(() =>
        withMap({ renumbered: [{ from: 'Gen.1.3', through: 'Gen.2.1', to: 'Gen.1.1' }] }),
      ).toThrow(/not a run of verses in one chapter/);
      expect(() => withMap({ together: [{ first: 'Nope.1.1', last: 'Gen.1.2' }] })).toThrow(
        /is not a verse reference/,
      );
      expect(() => withMap({ together: [{ first: 'Gen.1.99', last: 'Gen.2.1' }] })).toThrow(
        /Gen\.1\.99 is not in the KJV versification/,
      );
    });
  });

  describe('what each edition’s digitisation needs', () => {
    it('takes out footnote calls whose footnotes are not there', () => {
      const books = (verse2: string) =>
        createBooks((line) => (line === '\\v 2 Text of GEN 1:2.' ? verse2 : wordsOnly(line)));
      const file = withMap({ footnoteCalls: true }, books('\\v 2 Spirit1 of God౩ moved.'));
      expect(file.verses[1]).toBe('Spirit of God moved.');
      expect(file.verses[2]).toBe('ಪದಗಳು.');
      expect(() => withMap({ footnoteCalls: true }, books('\\v 2 Forty 40.'))).toThrow(
        /Gen\.1\.2 has a number in it, not a footnote call/,
      );
    });

    it('brackets each verse of a passage the edition brackets as a whole', () => {
      const books = createBooks((line) =>
        line === '\\v 9 Text of MRK 16:9.'
          ? '\\v 9 [Now when Jesus was risen'
          : line === '\\v 20 Text of MRK 16:20.'
            ? '\\v 20 And they went forth.]'
            : line,
      );
      const file = withMap({ bracketsAcrossVerses: true }, books);
      expect(file.verses[verseIndex('Mark', 16, 9)]).toBe('[Now when Jesus was risen]');
      expect(file.verses[verseIndex('Mark', 16, 10)]).toBe('[Text of MRK 16:10.]');
      expect(file.verses[verseIndex('Mark', 16, 20)]).toBe('[And they went forth.]');
      expect(() =>
        withMap(
          { bracketsAcrossVerses: true },
          createBooks(replacing('\\v 9 Text of MRK 16:9.', '\\v 9 a]')),
        ),
      ).toThrow(/Mark\.16\.9 has brackets that do not pair/);
      expect(() =>
        withMap(
          { bracketsAcrossVerses: true },
          createBooks(replacing('\\v 21 Text of REV 22:21.', '\\v 21 [Amen.')),
        ),
      ).toThrow(/a bracket is still open at the end of the text/);
    });

    it('reads the zero a legacy font typed for the anusvara inside a word, and leaves a numeral alone', () => {
      const file = withMap(
        { zeroForAnusvara: true },
        createBooks(replacing('\\v 2 Text of GEN 1:2.', '\\v 2 ಬ೦ದು ೧೦೦')),
      );
      expect(file.verses[1]).toBe('ಬಂದು ೧೦೦');
    });

    it('refuses a verse printed with one that has no text', () => {
      const books = createBooks(replacing('\\v 1 Text of GEN 1:1.', '\\v 1-2')).map((book) =>
        book.replace('\\v 2 Text of GEN 1:2.\n', ''),
      );
      expect(() => importBooks(books)).toThrow(
        /Gen\.1\.2 is printed with Gen\.1\.1, which has no text/,
      );
    });

    it('lets a verse the edition leaves out be missing altogether', () => {
      const books = createBooks((line) => (line === '\\v 21 Text of MAT 17:21.' ? null : line));
      const file = importUsfmBooks(books, 'malov', PROVENANCE, {
        markers: [],
        renumbered: [],
        together: [],
        because: '',
      });
      expect(file.verses[verseIndex('Matt', 17, 21)]).toBe('');
    });
  });
});
