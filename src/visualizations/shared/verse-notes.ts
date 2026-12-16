import { formatPassage, versePassage } from '../../core/bible/passage.ts';
import type { Versification } from '../../core/bible/versification.ts';
import type { Localization } from '../../i18n/use-locale.tsx';
import type { VerseNotes } from '../../translations/verse-text.ts';

/** The notes a verse without text of its own is shown with, in the interface's language. */
export function verseNotes(
  { t, books }: Pick<Localization, 't' | 'books'>,
  versification: Versification,
): VerseNotes {
  return {
    omitted: t('threads.omitted'),
    lost: t('verse.lost'),
    printedWith: (abbreviation, carrier) =>
      t('verse.printedWith')(
        abbreviation,
        formatPassage(versePassage(carrier), versification, books),
      ),
  };
}
