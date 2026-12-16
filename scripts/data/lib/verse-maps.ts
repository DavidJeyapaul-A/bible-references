import type { TranslationId } from '../../../src/core/datasets/ids.ts';

/**
 * Where an edition imported from USFM divides or numbers its verses differently from the KJV —
 * the numbering every verse in the app is indexed by — named one place at a time.
 *
 * Listed rather than inferred, for the reason `source-defects.ts` and `joined-verses.ts` give: a
 * rule loose enough to absorb every difference would also absorb a text numbered the Hebrew way
 * and wave it through one verse out. Each entry here was checked by reading the edition's verses
 * against the KJV's, and the importer refuses to build when an entry is not used, so an upstream
 * file that is corrected cannot leave a stale entry rearranging verses that are now right.
 *
 * Three kinds of difference, applied in this order:
 *
 * 1. `markers` — a verse number typed wrong in the digitisation: `3` where the printed page has
 *    30, or `19` written twice. Named by the chapter, the marker just before it as written, and
 *    the marker itself, which together pick out one marker even where the same wrong number
 *    appears twice.
 * 2. `renumbered` — a run of verses the edition numbers on from a different place, as the
 *    Hebrew does where its chapter breaks fall a verse away from the KJV's (Malayalam's
 *    Deuteronomy 13 starts with the KJV's 12:32). Mapped one to one, in order.
 * 3. `together` — KJV verses the edition prints as one, however it numbers the pieces: its
 *    text for all of them is kept, in its own order, under the first, and the others are marked
 *    as printed with it rather than left looking omitted.
 *
 * A source marker that names a range itself (`\v 3-4`) needs no entry: the edition has said that
 * it prints those verses together, and the importer records it the same way as `together`.
 */
export type MappedTranslationId = Extract<TranslationId, 'tamov' | 'malov' | 'telov' | 'kanov'>;

export interface MarkerCorrection {
  /** OSIS id of the chapter, e.g. `Gen.31`. */
  readonly chapter: string;
  /** The verse marker before this one in the same chapter, exactly as written; null for the first. */
  readonly after: string | null;
  /** The marker as the digitisation has it, e.g. `3` or `2-4`. */
  readonly wrote: string;
  /** What it should say, e.g. `30` or `2`. */
  readonly means: string;
}

export interface Renumbering {
  /** First and last of the edition's verses, as it numbers them (OSIS ids, one chapter). */
  readonly from: string;
  readonly through: string;
  /** The KJV verse the first of them is; the rest follow in order. */
  readonly to: string;
}

export interface PrintedTogether {
  /** First and last KJV verse of the passage the edition prints as one (OSIS ids). */
  readonly first: string;
  readonly last: string;
}

/**
 * A backslash with no marker after it, which a hand-typed digitisation leaves where a heading's
 * marker lost its letters (`\ Jesus at twelve…`) or before words of the verse itself. Which of
 * the two it is can only be read, so each is named by the verse it falls in — the KJV verse the
 * text before it belongs to, or `Book.chapter.0` before a chapter's first verse.
 *
 * A heading set as plain text before a chapter's first verse, with no marker at all, is listed
 * the same way, under `Book.chapter.0`.
 */
export interface LooseBackslash {
  readonly verse: string;
  /** `heading`: the rest of the line is a heading and is left out. `text`: only the backslash goes. */
  readonly is: 'heading' | 'text';
}

/**
 * A change to the markup of the source, made before it is read: a verse number typed as plain
 * text (`… ಹಾಗಾಯಿತು. 21 ಪರಲೋಕದ …`), a heading typed as a verse, a verse set after the next
 * chapter's heading. `find` has to occur exactly once in the whole text, and the importer checks
 * that `replace` has exactly the same letters as `find`, in any order: only markers, digits,
 * spacing and line breaks may differ. So a repair can move or renumber words, never alter one.
 */
export interface SourceRepair {
  readonly find: string;
  readonly replace: string;
  /**
   * A line typed twice. `find` is the first copy, and it may go only if the line straight after
   * it has the very same letters in the same order — so what is removed is a copy of what stays.
   */
  readonly removesRepeat?: true;
}

export interface VerseMap {
  readonly repairs?: readonly SourceRepair[];
  readonly markers: readonly MarkerCorrection[];
  readonly loose?: readonly LooseBackslash[];
  /**
   * KJV verses the edition prints but the digitisation has no words for: a verse marker with
   * nothing after it. Kept blank and said so — never filled in from another copy, which would
   * be text nobody here can check against the printed page.
   */
  readonly lost?: readonly string[];
  /**
   * The digitisation keeps the printed edition's footnote calls — a digit set against a word —
   * but not the footnotes they call (`దైవశక్తి1`, once `౩`). A number pointing at nothing is not part of the verse, and
   * these editions write every number in the text in words, so each digit goes. A number of two
   * digits or more would be wording after all, and stops the build.
   */
  readonly footnoteCalls?: true;
  /**
   * The edition brackets a doubtful passage as a whole — Mark's longer ending, the woman taken in
   * adultery — so a bracket opens in one verse and closes several verses later. Shown a verse at
   * a time, that would leave each verse's brackets unmatched; instead every verse of the passage
   * is bracketed on its own, which marks the same words.
   */
  readonly bracketsAcrossVerses?: true;
  /**
   * The digitisation types the anusvara (ಂ) as the Kannada digit zero (೦), which a legacy font
   * drew the same way: ಬ೦ದು for ಬಂದು. Inside a word the zero is read as the anusvara it stands
   * for; a zero standing on its own, a numeral, is left alone.
   */
  readonly zeroForAnusvara?: true;
  readonly renumbered: readonly Renumbering[];
  readonly together: readonly PrintedTogether[];
  /** What a reviewer needs to check the entries above. The code never reads it. */
  readonly because: string;
}

const NONE: VerseMap = { markers: [], renumbered: [], together: [], because: '' };

export const VERSE_MAPS: Readonly<Record<MappedTranslationId, VerseMap>> = {
  // Numbered the KJV way throughout; the digitisers joined the edition's two extra verses into
  // their neighbours themselves (see the `(43)` handling in `importers/usfm.ts`).
  tamov: NONE,

  malov: {
    markers: [
      // The edition ends 3 John and 1 Timothy a verse later than the KJV by splitting the KJV's
      // last verse: its 3 John 1:15 is "Peace be to thee. Our friends salute thee…", the second
      // half of the KJV's 1:14, and its 1 Timothy 6:22 is "Grace be with thee", the end of 6:21.
      { chapter: '3John.1', after: '14', wrote: '15', means: '14' },
      { chapter: '1Tim.6', after: '21', wrote: '22', means: '21' },
      // A revision that follows the Revised Version, which leaves out the verses the earliest
      // manuscripts do not have. Where it does, the edition keeps the numbers in step by
      // splitting the verse before in two: its Matthew 17:21 is "If ye have faith as a grain of
      // mustard seed…", the second half of the KJV's 17:20, and the KJV's 17:21 ("Howbeit this
      // kind goeth not out…") is not there. Each such second half goes back to its verse.
      { chapter: 'Matt.17', after: '20', wrote: '21', means: '20' },
      { chapter: 'Matt.18', after: '10', wrote: '11', means: '10' },
      { chapter: 'Mark.9', after: '43', wrote: '44', means: '43' },
      { chapter: 'Mark.9', after: '45', wrote: '46', means: '45' },
      // Matthew 23:14 ("ye devour widows' houses") is left out the same way, here by splitting
      // the verse after it: the edition's 23:14 and 23:15 are the KJV's 23:15.
      { chapter: 'Matt.23', after: '13', wrote: '14', means: '15' },
      { chapter: 'Matt.23', after: '14', wrote: '15', means: '15' },
      // Luke 23:17 ("For of necessity he must release one unto them at the feast") is kept, in
      // brackets, but after the crowd's cry rather than before it: the edition's 23:17 is the
      // KJV's 23:18 and its 23:18 the KJV's 23:17.
      { chapter: 'Luke.23', after: '16', wrote: '17', means: '18' },
      { chapter: 'Luke.23', after: '17', wrote: '18', means: '17' },
    ],
    renumbered: [
      // Deuteronomy 13 and 29 begin a verse early, as the Hebrew does: the edition's 13:1 is the
      // KJV's 12:32 ("What thing soever I command you, observe to do it…") and its 28:69 is the
      // KJV's 29:1 ("These are the words of the covenant…").
      { from: 'Deut.13.1', through: 'Deut.13.1', to: 'Deut.12.32' },
      { from: 'Deut.13.2', through: 'Deut.13.19', to: 'Deut.13.1' },
      { from: 'Deut.28.69', through: 'Deut.28.69', to: 'Deut.29.1' },
      { from: 'Deut.29.1', through: 'Deut.29.28', to: 'Deut.29.2' },
      // The Song's chapter 7 begins with "Return, return, O Shulamite", the KJV's 6:13.
      { from: 'Song.7.1', through: 'Song.7.1', to: 'Song.6.13' },
      { from: 'Song.7.2', through: 'Song.7.14', to: 'Song.7.1' },
      // Acts 15:34, Acts 28:29 and Romans 16:24 are left out without a split, and the verses
      // after them numbered on: the edition's Acts 15:34 is the KJV's 15:35 ("Paul also and
      // Barnabas continued in Antioch…").
      { from: 'Acts.15.34', through: 'Acts.15.40', to: 'Acts.15.35' },
      { from: 'Acts.28.29', through: 'Acts.28.30', to: 'Acts.28.30' },
      { from: 'Rom.16.24', through: 'Rom.16.26', to: 'Rom.16.25' },
    ],
    together: [
      // "After the LORD had smitten the river, seven days passed, and the LORD said unto
      // Moses…": the KJV's 7:25 and 8:1 as one sentence, numbered 8:1.
      { first: 'Exod.7.25', last: 'Exod.8.1' },
      // The towns David sent the spoil to, run on into one verse: Hormah, Chorashan, Athach and
      // Hebron, the KJV's 30:30 and 30:31.
      { first: '1Sam.30.30', last: '1Sam.30.31' },
      // The gifts brought to David at Mahanaim, the KJV's 17:28 and 17:29, as one list.
      { first: '2Sam.17.28', last: '2Sam.17.29' },
      // "Two women shall be grinding together; the one shall be taken, and the other left": the
      // edition's 17:36 begins with "the other left", and goes on with the KJV's 17:36 in brackets.
      { first: 'Luke.17.35', last: 'Luke.17.36' },
    ],
    bracketsAcrossVerses: true,
    because:
      'Read against the KJV verse by verse at every place the edition’s numbering parts from it.',
  },

  telov: {
    markers: [
      // The edition prints the KJV's 7:88 in two ("twenty and four bullocks," / "the rams
      // sixty, the he goats sixty…") and numbers on, so its 7:90 is the KJV's 7:89.
      { chapter: 'Num.7', after: '88', wrote: '89', means: '88' },
      { chapter: 'Num.7', after: '89', wrote: '90', means: '89' },
      // "That he may prolong his days… that his heart be not lifted up": the KJV's 17:20, which
      // the edition prints in two halves, in the order Telugu puts the clauses, numbered 19-20
      // and 21-22. Both halves go to the passage below.
      { chapter: 'Deut.17', after: '19-20', wrote: '21-22', means: '20' },
      // The last verse of 3 John and of Revelation 12, numbered as two by an edition that splits
      // them as later Bibles do; the KJV numbers each as one.
      { chapter: '3John.1', after: '13', wrote: '14-15', means: '14' },
      { chapter: 'Rev.12', after: '16', wrote: '17-18', means: '17' },
      // Like the Malayalam, a revision that leaves out the verses the earliest manuscripts do
      // not have and keeps its numbers in step by splitting a neighbour in two. Its Matthew
      // 17:21 is "nothing shall be impossible unto you", the end of the KJV's 17:20; its Mark
      // 9:44 is "than having two hands to go into hell", the end of the KJV's 9:43. Each piece
      // goes back to the verse it is part of.
      { chapter: 'Matt.17', after: '20', wrote: '21', means: '20' },
      // "How think ye? if a man have an hundred sheep…" split over 18:11 and 18:12.
      { chapter: 'Matt.18', after: '10', wrote: '11', means: '12' },
      { chapter: 'Matt.18', after: '11', wrote: '12', means: '12' },
      { chapter: 'Matt.23', after: '13', wrote: '14', means: '13' },
      { chapter: 'Mark.7', after: '15', wrote: '16', means: '15' },
      { chapter: 'Mark.9', after: '43', wrote: '44', means: '43' },
      { chapter: 'Mark.9', after: '45', wrote: '46', means: '45' },
      { chapter: 'Mark.11', after: '25', wrote: '26', means: '25' },
      { chapter: 'Mark.15', after: '27', wrote: '28', means: '27' },
      // "Where, Lord?… Wheresoever the body is", the KJV's 17:37, split over 17:36 and 17:37.
      { chapter: 'Luke.17', after: '35', wrote: '36', means: '37' },
      { chapter: 'Luke.17', after: '36', wrote: '37', means: '37' },
      { chapter: 'Luke.23', after: '16', wrote: '17', means: '16' },
      // "And they went down both into the water… and he baptized him", the KJV's 8:38, over
      // 8:37 and 8:38; the order to stop the chariot already ends the edition's 8:36.
      { chapter: 'Acts.8', after: '36', wrote: '37', means: '38' },
      { chapter: 'Acts.8', after: '37', wrote: '38', means: '38' },
      { chapter: 'Acts.15', after: '33', wrote: '34', means: '33' },
      // "By examining of whom thyself mayest take knowledge…", the end of the KJV's 24:8, over
      // 24:7 and 24:8; the KJV's 24:6b-8a is the passage the earliest manuscripts lack.
      { chapter: 'Acts.24', after: '6', wrote: '7', means: '8' },
      { chapter: 'Acts.24', after: '7', wrote: '8', means: '8' },
      { chapter: 'Acts.28', after: '28', wrote: '29', means: '28' },
      // Acts 23 from verse 4 on is one verse late in the digitisation: its 23:4 is "Then said
      // Paul, I wist not, brethren…", the KJV's 23:5, and so on to its 23:34-35, which are the
      // two halves of the KJV's 23:35. (The KJV's 23:4 ends the edition's 23:3; see below.)
      { chapter: 'Acts.23', after: '34', wrote: '35', means: '34' },
    ],
    // A backslash left at the end of the verse's line, with nothing after it.
    loose: [{ verse: 'Matt.7.5', is: 'text' }],
    // "Grace be with you all. Amen." — the marker is there and the words are not.
    lost: ['Heb.13.25'],
    footnoteCalls: true,
    renumbered: [{ from: 'Acts.23.4', through: 'Acts.23.34', to: 'Acts.23.5' }],
    together: [
      // The names of Jacob's sons, which the edition orders as the Hebrew lists them and
      // numbers 1, 2-4, 3 and 5: the KJV's 1:1-5 as one passage.
      { first: 'Exod.1.1', last: 'Exod.1.5' },
      // "Seven days were fulfilled, after that the LORD had smitten the river" opens the
      // edition's 8:1, as one sentence with the KJV's 8:1.
      { first: 'Exod.7.25', last: 'Exod.8.1' },
      // The offering of the people: the KJV's 35:6-8, which the edition divides 6, 7-8 and 8.
      { first: 'Exod.35.6', last: 'Exod.35.8' },
      // "…for I the LORD do sanctify them. And Moses told it unto Aaron…": the KJV's 21:23 and
      // 21:24 under the one number.
      { first: 'Lev.21.23', last: 'Lev.21.24' },
      // "All the gold of the spoons was an hundred and twenty shekels", the end of the KJV's 7:86,
      // opens the edition's 7:87.
      { first: 'Num.7.86', last: 'Num.7.87' },
      // The families of Gilead, numbered 29-32 and then 32 again.
      { first: 'Num.26.29', last: 'Num.26.32' },
      // The clean beasts, numbered 3-4 and 4-5.
      { first: 'Deut.14.3', last: 'Deut.14.5' },
      { first: 'Deut.17.19', last: 'Deut.17.20' },
      // The prophecy of the thirty pieces of silver, set as verse 9 and two verses numbered 10.
      { first: 'Matt.27.9', last: 'Matt.27.10' },
      // "And every man went unto his own house. Jesus went unto the mount of Olives": the KJV's
      // 7:53 and 8:1 as the edition's 8:1.
      { first: 'John.7.53', last: 'John.8.1' },
      // The angel troubling the water comes first in the edition, then the sick waiting in the
      // porches: the KJV's 5:3 and 5:4, in the other order.
      { first: 'John.5.3', last: 'John.5.4' },
      // "…commandest me to be smitten contrary to the law? And they that stood by said, Revilest
      // thou God's high priest?": the KJV's 23:3 and 23:4 under the one number.
      { first: 'Acts.23.3', last: 'Acts.23.4' },
    ],
    because:
      'Read against the KJV at every place the digitisation’s numbering parts from it. Its ' +
      'Revelation 12:17 breaks off mid-word, in the digitisation itself.',
  },
  kanov: {
    repairs: [
      // Matthew 23:20-22 typed on one line, the verse numbers as plain text.
      { find: 'ಹಾಗಾಯಿತು. 21 ಪರಲೋಕದ', replace: 'ಹಾಗಾಯಿತು.\n\\v 21 ಪರಲೋಕದ' },
      { find: 'ಹಾಗಾಯಿತು. 22 ಪರಲೋಕದ', replace: 'ಹಾಗಾಯಿತು.\n\\v 22 ಪರಲೋಕದ' },
      { find: '\\v\n\\v 23', replace: '\\v 23' },
      // Luke 16's heading typed as a verse, and the chapter number left before verse 1.
      { find: '\\v s ಮುಂದಿನ', replace: '\\s ಮುಂದಿನ' },
      { find: '16 \\v 1 ಯೇಸು', replace: '\\v 1 ಯೇಸು' },
      // Ecclesiastes 6:12 typed twice over, word for word; the first copy goes.
      {
        find: '\\v 12ನೆರಳಿನಂತೆ ವ್ಯರ್ಥವಾಗಿ ಕಳೆದುಹೋಗುವ ಮನುಷ್ಯನ ಜೀವಮಾನದ ದಿನಗಳಲ್ಲೆಲ್ಲಾ ಅವನಿಗೆ ಯಾವುದು ಮೇಲೆಂದು ಯಾರಿಗೆ ಗೊತ್ತು.? ತಾನು ಕಾಲವಾದ ಮೇಲೆ ಇಹಲೋಕದಲ್ಲಿ ಏನಾಗುವದೆಂದು ಅವನು ಯಾರಿಂದ ತಿಳಿದುಕೊಂಡಾನು?\n',
        replace: '',
        removesRepeat: true,
      },
      // An empty second marker for James 3:18.
      { find: '\n\\v 18\n\\c 4\n\\s ಜಗಳ', replace: '\n\\c 4\n\\s ಜಗಳ' },
      // Numbers 22:1 is a heading summarising the chapter, typed as a verse; the verses after it are numbered on from it (below).
      {
        find: '\\v 1 ಮೋವಾಬ್ಯರ ಅರಸನಾದ ಬಾಲಾಕನು ಇಸ್ರಾಯೇಲ್ಯರನ್ನು ಶಪಿಸುವದಕ್ಕೆ ಬಿಳಾಮನನ್ನು ಕರಿಸಲು ಬಿಳಾಮನು ಅವರನ್ನು ಶಪಿಸದೆ ಅವರ ಅಭಿವೃದ್ಧಿಯನ್ನೇ ಮು೦ತಿಳಿಸಿದ್ದು.\n',
        replace:
          '\\s ಮೋವಾಬ್ಯರ ಅರಸನಾದ ಬಾಲಾಕನು ಇಸ್ರಾಯೇಲ್ಯರನ್ನು ಶಪಿಸುವದಕ್ಕೆ ಬಿಳಾಮನನ್ನು ಕರಿಸಲು ಬಿಳಾಮನು ಅವರನ್ನು ಶಪಿಸದೆ ಅವರ ಅಭಿವೃದ್ಧಿಯನ್ನೇ ಮು೦ತಿಳಿಸಿದ್ದು.\n',
      },
      // The edition’s own verse number, left inside the verse it begins.
      { find: 'ಅರಸನಾಗಿದ್ದನು. ೩. ಇಸ್ರಾಯೇಲ್ಯರು', replace: 'ಅರಸನಾಗಿದ್ದನು. ಇಸ್ರಾಯೇಲ್ಯರು' },
      // 1 Chronicles 21:13 typed as "1 3"; 1 Thessalonians 4:4-5 as "4.5".
      { find: '\\v 1 3 ಅದಕ್ಕೆ', replace: '\\v 13 ಅದಕ್ಕೆ' },
      { find: '\\v 4.5 ದೇವರನ್ನರಿಯದ', replace: '\\v 4-5 ದೇವರನ್ನರಿಯದ' },
      // Digits typed by mistake at the end of a verse, or inside one.
      { find: 'ಭಯಪಟ್ಟರು. 6\n', replace: 'ಭಯಪಟ್ಟರು.\n' },
      { find: 'ಅಪ್ಪಣೆಕೊಡದೆಹೋದನು. 0\n', replace: 'ಅಪ್ಪಣೆಕೊಡದೆಹೋದನು.\n' },
      { find: 'ನೋಹನಿಗೆ-0ಎಲ್ಲಾ', replace: 'ನೋಹನಿಗೆ-ಎಲ್ಲಾ' },
      // A poetry marker that lost its backslash.
      { find: '\nq1 \\v 17 ಎಂದು', replace: '\n\\q1 \\v 17 ಎಂದು' },
      { find: '\nq1 \\v 24 ಜನರು', replace: '\n\\q1 \\v 24 ಜನರು' },
      { find: '\nq1 \\v 42-43 ', replace: '\n\\q1 \\v 42-43 ' },
      // Verse numbers typed into the text: inline in Genesis 15:19 (the names run on as the
      // edition's 19-21), doubled in Genesis 32:13, without the backslash in Exodus 5:12.
      { find: 'ಕೆನಿಜೀಯರೂ 20 ಕದ್ಮೋನಿಯರೂ', replace: 'ಕೆನಿಜೀಯರೂ ಕದ್ಮೋನಿಯರೂ' },
      { find: 'ರೆಫಾಯರೂ 21', replace: 'ರೆಫಾಯರೂ' },
      { find: '\\v 13-14-15 ಅವನು', replace: '\\v 13-15 ಅವನು' },
      { find: 'ಎಂದು ಹೇಳಿದನು. v 12 ಹೀಗಿರಲಾಗ', replace: 'ಎಂದು ಹೇಳಿದನು.\n\\v 12 ಹೀಗಿರಲಾಗ' },
      // A verse marker typed twice.
      { find: '\\v \\v 12', replace: '\\v 12' },
      { find: '\\v \\v 9', replace: '\\v 9' },
      { find: '\\v \\v 14', replace: '\\v 14' },
      { find: '\\v \\v 19', replace: '\\v 19' },
      // "And every man went unto his own house", the KJV's John 7:53, typed after chapter 8's
      // heading with no verse marker. It goes back to the end of chapter 7, where it is read.
      {
        find: '\\c 8\n\\s ಫರಿಸಾಯರು ವ್ಯಬಿಚಾರಿಣಿಯಾದ ಒಬ್ಬ ಹೆಂಗಸನ್ನು ಯೇಸುವಿನ ಮುಂದೆ ತೀರ್ಪಿಗಾಗಿ ನಿಲ್ಲಿಸಿದ್ದು.\n\\p ಎಲ್ಲರು ತಮ್ಮ ತಮ್ಮ ಮನೆಗೆ ಹೋದರು. ಯೇಸು ಎಣ್ಣೇಮರಗಳ ಗುಡ್ಡಕ್ಕೆ ಹೋದನು.\n',
        replace:
          '\\v 53 ಎಲ್ಲರು ತಮ್ಮ ತಮ್ಮ ಮನೆಗೆ ಹೋದರು. ಯೇಸು ಎಣ್ಣೇಮರಗಳ ಗುಡ್ಡಕ್ಕೆ ಹೋದನು.\n\\c 8\n\\s ಫರಿಸಾಯರು ವ್ಯಬಿಚಾರಿಣಿಯಾದ ಒಬ್ಬ ಹೆಂಗಸನ್ನು ಯೇಸುವಿನ ಮುಂದೆ ತೀರ್ಪಿಗಾಗಿ ನಿಲ್ಲಿಸಿದ್ದು.\n',
      },
    ],
    markers: [
      // A verse marker typed with no number. Most are the next verse; three are the second half
      // of the verse before — "David the king begat Solomon of her that had been the wife of
      // Urias", the end of Matthew 1:6 — and go back onto it.
      { chapter: 'Gen.12', after: '6', wrote: '', means: '7' },
      { chapter: 'Josh.23', after: '2', wrote: '', means: '3' },
      { chapter: 'Neh.10', after: '37-39', wrote: '', means: '37' },
      { chapter: 'Ps.80', after: '3', wrote: '', means: '4' },
      { chapter: 'Matt.1', after: '6', wrote: '', means: '6' },
      { chapter: 'Matt.3', after: '4', wrote: '', means: '5' },
      { chapter: 'Matt.5', after: '12', wrote: '', means: '13' },
      { chapter: 'Matt.19', after: '22', wrote: '', means: '23' },
      { chapter: 'Luke.12', after: '46', wrote: '', means: '46' },
      // Numbers 22 after its heading-as-verse-1 (see the repairs): the edition's 2 is the KJV's 22:1
      // and its 3 the KJV's 22:2-3.
      { chapter: 'Num.22', after: '', wrote: '2', means: '1' },
      { chapter: 'Num.22', after: '2', wrote: '3', means: '2-3' },
      // Verse numbers typed wrong. Each was read against the KJV and against the Tamil, Telugu
      // and Malayalam texts beside it. Most are a verse whose own marker was never typed, its
      // words run on into the verse before or after (`\\v 8` holding the KJV's 8 and 9) and so
      // read as printed together; the rest are a number typed wrong (`3` for 30, `1` for 18).
      { chapter: 'Gen.1', after: '16', wrote: '17', means: '17-18' },
      { chapter: 'Gen.15', after: '18', wrote: '19', means: '19-21' },
      { chapter: 'Gen.24', after: '45', wrote: '45', means: '46' },
      { chapter: 'Gen.30', after: '9', wrote: '10', means: '10-11' },
      { chapter: 'Josh.12', after: '', wrote: '12', means: '1' },
      { chapter: 'Josh.12', after: '7', wrote: '8', means: '8-9' },
      { chapter: 'Josh.18', after: '19', wrote: '20', means: '20-21' },
      { chapter: 'Josh.21', after: '9', wrote: '10', means: '10-11' },
      { chapter: '1Kgs.2', after: '12', wrote: '10-13', means: '13' },
      { chapter: '1Kgs.10', after: '20', wrote: '21', means: '21-22' },
      { chapter: '2Kgs.1', after: '11', wrote: '12', means: '12-13' },
      { chapter: '2Kgs.10', after: '34', wrote: '35', means: '35-36' },
      { chapter: '2Chr.19', after: '7', wrote: '8-11', means: '8-10' },
      { chapter: '2Chr.21', after: '15', wrote: '16-18', means: '16-17' },
      { chapter: '2Chr.35', after: '10-11', wrote: '11-12', means: '12' },
      { chapter: 'Neh.1', after: '4', wrote: '5-9', means: '5-6' },
      { chapter: 'Neh.2', after: '10', wrote: '11', means: '11-12' },
      { chapter: 'Esth.8', after: '7-8', wrote: '9-10', means: '9' },
      { chapter: 'Esth.9', after: '20', wrote: '22', means: '21-22' },
      { chapter: 'Ps.18', after: '5', wrote: '6', means: '6-7' },
      { chapter: 'Jer.36', after: '30', wrote: '31', means: '31-32' },
      { chapter: 'Mal.1', after: '10', wrote: '13', means: '11' },
      { chapter: 'Matt.1', after: '14', wrote: '15', means: '15-16' },
      { chapter: 'Matt.2', after: '6', wrote: '7', means: '7-8' },
      { chapter: 'Matt.2', after: '9', wrote: '10', means: '10-11' },
      { chapter: 'Matt.5', after: '16', wrote: '15', means: '17' },
      { chapter: 'Matt.5', after: '32', wrote: '31', means: '33' },
      { chapter: 'Matt.6', after: '14', wrote: '15', means: '15-16' },
      { chapter: 'Matt.6', after: '29', wrote: '3', means: '30' },
      { chapter: 'Matt.7', after: '9', wrote: '11', means: '10-11' },
      { chapter: 'Matt.8', after: '32', wrote: '33', means: '33-34' },
      { chapter: 'Matt.9', after: '25', wrote: '26', means: '26-27' },
      { chapter: 'Matt.9', after: '31', wrote: '30', means: '32' },
      { chapter: 'Matt.10', after: '31', wrote: '30', means: '32' },
      { chapter: 'Matt.10', after: '33', wrote: '32', means: '34' },
      { chapter: 'Matt.11', after: '24', wrote: '23', means: '25' },
      { chapter: 'Matt.13', after: '23', wrote: '22', means: '24' },
      { chapter: 'Matt.18', after: '10', wrote: '11', means: '11-13' },
      { chapter: 'Matt.19', after: '13', wrote: '14', means: '14-15' },
      { chapter: 'Matt.20', after: '29', wrote: '30', means: '30-31' },
      { chapter: 'Matt.22', after: '42', wrote: '43-44', means: '43-45' },
      { chapter: 'Matt.27', after: '17-18', wrote: '19', means: '19-20' },
      { chapter: 'Mark.1', after: '41', wrote: '42', means: '42-44' },
      { chapter: 'Mark.13', after: '17', wrote: '18', means: '18-19' },
      { chapter: 'Mark.14', after: '56', wrote: '57', means: '57-58' },
      { chapter: 'Luke.24', after: '5', wrote: '67', means: '6-7' },
      { chapter: 'Luke.24', after: '27', wrote: '28', means: '28-29' },
      { chapter: 'Eph.3', after: '17', wrote: '18', means: '18-19' },
      { chapter: 'Eph.5', after: '12', wrote: '13', means: '13-14' },
      { chapter: 'Eph.5', after: '25', wrote: '27', means: '26-27' },
      { chapter: '1Thess.5', after: '15', wrote: '16', means: '16-17' },
      { chapter: '1Thess.5', after: '18', wrote: '19', means: '19-20' },
      { chapter: 'Titus.2', after: '1', wrote: '2', means: '2-3' },
      { chapter: 'Titus.3', after: '3', wrote: '4', means: '4-5' },
      { chapter: 'Heb.13', after: '', wrote: '1', means: '1-2' },
      { chapter: '3John.1', after: '14', wrote: '15', means: '14' },
      { chapter: 'Rev.12', after: '17', wrote: '18', means: '17' },
      { chapter: 'Rev.14', after: '17', wrote: '1', means: '18' },
      { chapter: '2Chr.6', after: '34-35', wrote: '36-37', means: '36-39' },
      // the first half of 1:11, numbered 10 again
      { chapter: 'Hag.1', after: '10', wrote: '10', means: '11' },
      { chapter: 'Hag.1', after: '10', wrote: '11', means: '11' },
      { chapter: 'Matt.27', after: '17-18', wrote: '19', means: '19-20' },
      // the end of 17:20; the KJV’s 17:21 is left out
      { chapter: 'Matt.17', after: '20', wrote: '21', means: '20' },
      // "How think ye?…", the KJV’s 18:12 and 18:13 as one verse; its 18:11 is left out
      { chapter: 'Matt.18', after: '10', wrote: '11', means: '12-13' },
      // the end of 11:25; the KJV’s 11:26 is left out
      { chapter: 'Mark.11', after: '25', wrote: '26', means: '25' },
      // the eunuch’s question, the end of 8:36; the KJV’s 8:37 is left out
      { chapter: 'Acts.8', after: '36', wrote: '37', means: '36' },
      // the crowd’s cry, the KJV’s 23:18, in two pieces; its 23:17 is left out
      { chapter: 'Luke.23', after: '16', wrote: '17', means: '18' },
      { chapter: 'Luke.23', after: '17', wrote: '18', means: '18' },
    ],
    loose: [
      // Headings whose marker lost its letters, and parallel references.
      { verse: 'Luke.2.40', is: 'heading' },
      { verse: 'Luke.3.0', is: 'heading' },
      { verse: 'Luke.7.35', is: 'heading' },
      { verse: 'Luke.8.3', is: 'heading' },
      { verse: 'Luke.17.6', is: 'heading' },
      { verse: 'Acts.21.16', is: 'heading' },
      { verse: 'Acts.21.26', is: 'heading' },
      { verse: 'Acts.28.10', is: 'heading' },
      // Headings set as plain text before a chapter's first verse.
      { verse: 'Gen.46.0', is: 'heading' },
      { verse: 'Num.11.0', is: 'heading' },
      { verse: 'Num.13.0', is: 'heading' },
      { verse: 'Judg.7.0', is: 'heading' },
      { verse: '1Sam.13.0', is: 'heading' },
      { verse: 'Neh.6.0', is: 'heading' },
      // Before words of the verse — the LORD's name proclaimed in Exodus 34:6, the voice in the
      // wilderness in Luke 3:4, Paul's words in Acts 20:18 and 24:10 — or before nothing at all.
      { verse: 'Gen.3.7', is: 'text' },
      { verse: 'Exod.34.6', is: 'text' },
      { verse: 'Judg.1.28', is: 'text' },
      { verse: 'Judg.21.23', is: 'text' },
      { verse: 'Mark.4.12', is: 'text' },
      { verse: 'Luke.3.4', is: 'text' },
      { verse: 'Luke.19.40', is: 'text' },
      { verse: 'Acts.20.18', is: 'text' },
      { verse: 'Acts.24.10', is: 'text' },
      { verse: '1Tim.6.0', is: 'text' },
    ],
    // Verse markers with nothing after them, in the middle of their chapters: "And Rebekah lifted
    // up her eyes" (Genesis 24:64), and the first two verses of 2 Kings 7.
    // Also "Surely he hath borne our griefs" (Isaiah 53:4), Habakkuk 2:20 and Acts 15:12-13:
    // nothing after the marker, and nothing missing from the verses beside it either.
    lost: ['Gen.24.64', '2Kgs.7.1', '2Kgs.7.2', 'Isa.53.4', 'Hab.2.20', 'Acts.15.12', 'Acts.15.13'],
    zeroForAnusvara: true,
    renumbered: [],
    together: [
      // An empty marker whose words were typed into the verse beside it.
      { first: 'Gen.23.5', last: 'Gen.23.6' },
      { first: 'Exod.2.7', last: 'Exod.2.8' },
      { first: 'Exod.40.1', last: 'Exod.40.2' },
      // "Obey my voice… that I may perform the oath": the KJV's Jeremiah 11:3-5, divided by the
      // edition 3-4 and 5 in different places from the KJV's.
      { first: 'Jer.11.3', last: 'Jer.11.5' },
      // The prayer of 2 Chronicles 6:26-31, typed with its markers out of order (26, 28, 30, 31).
      { first: '2Chr.6.26', last: '2Chr.6.31' },
      // Paul's greeting, which the edition sets as one sentence, the addressees first: the
      // KJV's 1:1-7 in its first verse and the next five.
      { first: 'Rom.1.1', last: 'Rom.1.7' },
    ],
    because:
      'Read against the KJV at every place the digitisation’s numbering or markup parts from it.',
  },
};
