import type { LocaleId } from '../locale-id.ts';

/**
 * What a reader of each language types into the search box, and what it must find.
 *
 * A language's book names pass every other check in `completeness.ts` without anybody having
 * read them: nothing is blank, no two books claim one spelling, every name is there. None of
 * that says whether `யோவா` means John or Joel, or that `யோ` alone should ask rather than guess.
 *
 * `bookNameCollisions` cannot answer it either: it proves two books never claim the same
 * spelling, not which of them a reader reaches. `யோவா` finds John only because John's
 * abbreviation claims that exact spelling; give it to Joel and every reader typing `யோவா 3:16`
 * would land in Joel, with every check still green.
 *
 * So each language carries the cases a native speaker signed off on, and they are run through
 * the real parser. `completeness.ts` requires a row for every spelling that folding makes ambiguous
 * (`contestedSpellings`), and names the missing ones, so a new language is told exactly which
 * cases it has to pin rather than being left to guess.
 */
export interface AcceptanceCase {
  /** Exactly what is typed, accents and all. */
  readonly typed: string;
  /**
   * What must come back:
   *
   * - `Book.chapter` or `Book.chapter.verse` — an OSIS reference, e.g. `John.3.16`, `Ps.23`;
   * - `ambiguous:A,B,C` — the reader is asked which book they meant, and these are the choices;
   * - `unknown` — no book of that name.
   */
  readonly expect: string;
  /** Why this row is here. A reviewer should be able to tell without reading the parser. */
  readonly note: string;
}

export const BOOK_ACCEPTANCE: Readonly<Record<LocaleId, readonly AcceptanceCase[]>> = {
  en: [
    { typed: 'John 3:16', expect: 'John.3.16', note: 'The plain case: a full name and a verse.' },
    { typed: 'Gen 1:1', expect: 'Gen.1.1', note: 'The usual abbreviation.' },
    { typed: 'Ps 23', expect: 'Ps.23', note: 'A whole chapter, with no verse.' },
    { typed: 'Job 1:1', expect: 'Job.1.1', note: 'Job is a whole name in English, not an accent.' },
    {
      typed: 'Jo 3:16',
      expect: 'ambiguous:Josh,Job,Joel,Jonah,John',
      note: 'English has no book called Jo, so the reader is asked which of the five they meant.',
    },
    { typed: '1 Cor 13', expect: '1Cor.13', note: 'A numbered book, written with a space.' },
    { typed: '1co13', expect: '1Cor.13', note: 'The same with nothing between any of it.' },
    { typed: 'II Kings 2', expect: '2Kgs.2', note: 'A roman numeral for the number.' },
    { typed: 'Rev 22:21', expect: 'Rev.22.21', note: 'The last verse of the Bible.' },
    { typed: 'Habbakuk 1', expect: 'unknown', note: 'A misspelling is not quietly corrected.' },
  ],
  ta: [
    // Tamil has no accents to fold, so no spelling here is contested; these are the cases a Tamil
    // reader types, run through the real parser so that a change to a name or an abbreviation
    // that sends one of them elsewhere fails the build. To be confirmed by a Tamil reader.
    { typed: 'யோவான் 3:16', expect: 'John.3.16', note: 'The plain case: a full name and a verse.' },
    {
      typed: 'யோவா 3:16',
      expect: 'John.3.16',
      note: 'The abbreviation the Old Version’s margins use.',
    },
    {
      typed: 'யோ 3:16',
      expect: 'ambiguous:Josh,Job,Joel,Jonah,John',
      note: 'Five books begin with யோ, so the reader is asked which one they meant.',
    },
    { typed: 'யோபு 1:1', expect: 'Job.1.1', note: 'Job is a whole name, not the start of John.' },
    {
      typed: 'யோவேல் 2:28',
      expect: 'Joel.2.28',
      note: 'Joel shares யோவ with John and is still found.',
    },
    { typed: 'ஆதி 1:1', expect: 'Gen.1.1', note: 'The first verse, by its abbreviation.' },
    { typed: 'ஆதியாகமம் 1:1', expect: 'Gen.1.1', note: 'And by its full name.' },
    { typed: 'சங் 23', expect: 'Ps.23', note: 'A whole chapter, with no verse.' },
    { typed: 'சங்கீதம் 23:1', expect: 'Ps.23.1', note: 'The Psalms by name.' },
    { typed: '1 கொரி 13', expect: '1Cor.13', note: 'A numbered book, written with a space.' },
    { typed: '1கொரி13', expect: '1Cor.13', note: 'The same with nothing between any of it.' },
    {
      typed: '1 யோவான் 4:8',
      expect: '1John.4.8',
      note: 'A numbered book sharing a name with a gospel.',
    },
    {
      typed: '1 ராஜாக்கள் 18',
      expect: '1Kgs.18',
      note: 'Kings without the leading இ, as most type it.',
    },
    { typed: 'அப்போஸ்தலர் 2:38', expect: 'Acts.2.38', note: 'Acts by its short name.' },
    { typed: 'எபி 11:1', expect: 'Heb.11.1', note: 'Hebrews, one letter from Ephesians (எபே).' },
    { typed: 'எபே 2:8', expect: 'Eph.2.8', note: 'And Ephesians.' },
    { typed: 'வெளி 22:21', expect: 'Rev.22.21', note: 'The last verse of the Bible.' },
    {
      typed: 'வெளிப்படுத்துதல் 21:4',
      expect: 'Rev.21.4',
      note: 'The name the Indian Revised Version prints for Revelation.',
    },
    { typed: 'John 3:16', expect: 'John.3.16', note: 'An English name still works in Tamil.' },
    {
      typed: 'ஆபகுக் 1',
      expect: 'unknown',
      note: 'A misspelling of ஆபகூக் is not quietly corrected.',
    },
  ],
};
