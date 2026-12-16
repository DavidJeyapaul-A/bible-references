import type { TranslationId } from '../../../src/core/datasets/ids.ts';
import type { DefectiveTranslationId } from './source-defects.ts';

/**
 * Verses an edition numbers as two where the KJV — the numbering every verse in the app is indexed
 * by — has one, named one at a time.
 *
 * Listed rather than inferred, for the reason `source-defects.ts` gives: a verse number the KJV
 * does not have is otherwise refused outright, and that refusal is what stops a text numbered the
 * Hebrew way from going in one verse out. A rule that joined any extra verse onto the one before
 * it would wave exactly that text through. Each entry here was checked by reading both sides: the
 * edition's two verses together say what the KJV's one says.
 *
 * The importer refuses to build when an entry is not used, so an upstream file that is fixed (or
 * renumbered) cannot leave a join standing that no longer applies.
 */
export interface JoinedVerse {
  readonly translationId: DefectiveTranslationId;
  /** OSIS id of the edition's verse that the KJV numbering does not have, e.g. `3John.1.15`. */
  readonly verse: string;
  /** OSIS id of the KJV verse its text is appended to; it has to come just before. */
  readonly into: string;
  /** Why the two are one verse. For a reviewer; the code never reads it. */
  readonly because: string;
}

export const JOINED_VERSES: readonly JoinedVerse[] = [
  {
    translationId: 'tamirv',
    verse: '3John.1.15',
    into: '3John.1.14',
    because:
      'The IRV, like most modern editions, ends 3 John at verse 15 by splitting the KJV’s 1:14: ' +
      'its 1:14 is “I hope to see you soon, and we will speak face to face” and its 1:15 is ' +
      '“Peace be to you. The friends greet you. Greet the friends by name.” — the second half ' +
      'of the KJV verse. OpenBible’s cross-references are remapped the same way.',
  },
];

/** The joins recorded against one translation, by the edition's verse that is joined away. */
export function joinsFor(translationId: TranslationId): ReadonlyMap<string, JoinedVerse> {
  return new Map(
    JOINED_VERSES.filter((join) => join.translationId === translationId).map((join) => [
      join.verse,
      join,
    ]),
  );
}
