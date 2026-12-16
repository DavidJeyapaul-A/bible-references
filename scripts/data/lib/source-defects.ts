import type { TranslationId } from '../../../src/core/datasets/ids.ts';

/**
 * Text in an upstream file that is not part of the translation, named one verse at a time.
 *
 * Twice now a pattern has been written against the shape of a defect that had already been
 * found, and twice the next defect has been a different shape and gone straight through: the
 * Riveduta's parenthesised verse numbers escaped a rule written for the Lutherbibel's square
 * brackets, and these chapter headings escaped the rule written for both. A third pattern would
 * fail the same way, because the thing being matched is "material an editor left behind", which
 * has no shape.
 *
 * So these are listed rather than matched. The cost is that each one had to be found by reading
 * the text; the gain is that the list cannot reach a verse it does not name, and a reviewer can
 * see exactly what was taken out of which verse and judge it.
 *
 * Two things keep the list from rotting. The importer refuses to build when an entry matches
 * nothing, which catches both a `remove` string that was mistyped when it was written and an
 * upstream file that has since been fixed — in the second case the entry has done its job and
 * should go. And `data/sources.json` pins the SHA-256 of the exact archive entry each of these
 * was read out of, so the text cannot change under the list without somebody running
 * `npm run data:fetch -- --update` on purpose and looking at the diff.
 */
/**
 * The translations this list can speak for: the ones imported from an eBible VPL file or from
 * USFM (`importers/usfm.ts`).
 *
 * `defectsFor` is consulted by those importers alone, and so is the guard that refuses an entry
 * matching nothing. An entry naming the BSB, which has an importer of its own, would therefore
 * be removed from nothing and reported by nothing — a correction that looks applied and is not.
 * Narrowed here so the compiler asks the question instead of a reader noticing.
 */
export type DefectiveTranslationId = Exclude<TranslationId, 'bsb'>;

export interface SourceDefect {
  readonly translationId: DefectiveTranslationId;
  /** OSIS id of the verse, e.g. `Matt.5.48`. */
  readonly verse: string;
  /** The exact text to take out, as it stands in the source. */
  readonly remove: string;
  /** Why it is not the translation's words. For a reviewer; the code never reads it. */
  readonly because: string;
}

/**
 * A lone square bracket typed into the middle of a Kannada word (`ಆಕಾಶ]ದಿಂದ`), opening or closing
 * nothing. The edition does use brackets, in pairs, for words the translators supplied; each of
 * these is the only bracket in its verse.
 */
const STRAY_BRACKET = 'A bracket with no partner, typed inside a word; the only one in the verse.';

export const SOURCE_DEFECTS: readonly SourceDefect[] = [
  {
    translationId: 'tamov',
    verse: 'Gen.4.1',
    remove: '/',
    because:
      'A slash typed before the first word, "/ஆதாம்" — the only "/" anywhere in the ' +
      'digitisation, and not in the 1957 printing it was typed from.',
  },
  { translationId: 'kanov', verse: 'Gen.26.15', remove: ']', because: STRAY_BRACKET },
  { translationId: 'kanov', verse: 'Gen.44.1', remove: ']', because: STRAY_BRACKET },
  { translationId: 'kanov', verse: 'Exod.4.19', remove: ']', because: STRAY_BRACKET },
  { translationId: 'kanov', verse: 'Exod.10.28', remove: ']', because: STRAY_BRACKET },
  { translationId: 'kanov', verse: 'Exod.16.4', remove: ']', because: STRAY_BRACKET },
  { translationId: 'kanov', verse: 'Josh.19.9', remove: ']', because: STRAY_BRACKET },
  { translationId: 'kanov', verse: '1Sam.18.8', remove: ']', because: STRAY_BRACKET },
  { translationId: 'kanov', verse: '1Sam.23.15', remove: ']', because: STRAY_BRACKET },
  { translationId: 'kanov', verse: '2Sam.8.1', remove: ']', because: STRAY_BRACKET },
  { translationId: 'kanov', verse: '1Kgs.9.2', remove: ']', because: STRAY_BRACKET },
  { translationId: 'kanov', verse: '1Kgs.12.15', remove: ']', because: STRAY_BRACKET },
  { translationId: 'kanov', verse: '2Kgs.9.12', remove: ']', because: STRAY_BRACKET },
  { translationId: 'kanov', verse: '2Kgs.10.30', remove: ']', because: STRAY_BRACKET },
  { translationId: 'kanov', verse: '2Kgs.15.29', remove: ']', because: STRAY_BRACKET },
  { translationId: 'kanov', verse: '2Kgs.23.26', remove: ']', because: STRAY_BRACKET },
  { translationId: 'kanov', verse: '1Chr.24.31', remove: ']', because: STRAY_BRACKET },
  { translationId: 'kanov', verse: '1Chr.25.5', remove: '[', because: STRAY_BRACKET },
  { translationId: 'kanov', verse: 'Ezra.6.6', remove: ']', because: STRAY_BRACKET },
  { translationId: 'kanov', verse: 'Neh.8.18', remove: '[', because: STRAY_BRACKET },
  { translationId: 'kanov', verse: 'Isa.3.18', remove: ']', because: STRAY_BRACKET },
  { translationId: 'kanov', verse: 'Isa.5.15', remove: ']', because: STRAY_BRACKET },
  { translationId: 'kanov', verse: 'Amos.7.11', remove: ']', because: STRAY_BRACKET },
  { translationId: 'kanov', verse: 'Zeph.2.9', remove: ']', because: STRAY_BRACKET },
  { translationId: 'kanov', verse: 'Rev.19.3', remove: ']', because: STRAY_BRACKET },
];

/** The defects recorded against one translation, by the verse each belongs to. */
export function defectsFor(translationId: TranslationId): ReadonlyMap<string, SourceDefect> {
  return new Map(
    SOURCE_DEFECTS.filter((defect) => defect.translationId === translationId).map((defect) => [
      defect.verse,
      defect,
    ]),
  );
}
