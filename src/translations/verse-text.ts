import type { VerseIndex } from '../core/bible/verse-ref.ts';
import type { Translation } from './translation.ts';

/** What to say in place of a verse that has no text of its own, in the interface's language. */
export interface VerseNotes {
  /** The translation leaves the verse out. */
  readonly omitted: (abbreviation: string) => string;
  /** The edition prints the verse, but the digitised text it was imported from lacks it. */
  readonly lost: (abbreviation: string) => string;
  /** The translation prints the verse inside `carrier`, whose text follows the note. */
  readonly printedWith: (abbreviation: string, carrier: VerseIndex) => string;
}

/**
 * A verse's text, or a note in its place where the translation has none for it.
 *
 * Where the verse is shown on its own, a verse printed together with a neighbour is given that
 * neighbour's text after the note (`withCarrier`): the words are there, only not under this
 * verse's number, and a reader who opened it came for them. In a list of verses the neighbour is
 * usually on screen already, and repeating its text would print the same words twice.
 */
export function verseTextOrNote(
  translation: Translation,
  verse: VerseIndex,
  notes: VerseNotes,
  { withCarrier = false }: { readonly withCarrier?: boolean } = {},
): string {
  const text = translation.verseText(verse);
  if (text !== '') {
    return text;
  }
  const abbreviation = translation.manifest.abbreviation;
  const carrier = translation.printedWith(verse);
  if (carrier === undefined) {
    return translation.isLost(verse) ? notes.lost(abbreviation) : notes.omitted(abbreviation);
  }
  const note = notes.printedWith(abbreviation, carrier);
  return withCarrier ? `${note} ${translation.verseText(carrier)}` : note;
}
