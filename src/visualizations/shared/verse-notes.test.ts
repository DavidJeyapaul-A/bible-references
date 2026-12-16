import { describe, expect, it } from 'vitest';
import { CANONICAL_VERSIFICATION } from '../../core/bible/versification.ts';
import { localizationFor } from '../../i18n/use-locale.tsx';
import { verseIndex } from '../../test-utils/fixtures.ts';
import { verseNotes } from './verse-notes.ts';

describe('verseNotes', () => {
  it('names the verse a joined verse is printed with, in the interface’s language', () => {
    const carrier = verseIndex('Exod', 7, 25);
    expect(
      verseNotes(localizationFor('en'), CANONICAL_VERSIFICATION).printedWith('BSI', carrier),
    ).toBe('In the BSI, this verse is printed together with Exodus 7:25.');
    expect(
      verseNotes(localizationFor('ta'), CANONICAL_VERSIFICATION).printedWith('BSI', carrier),
    ).toMatch(/^BSI பதிப்பில் இந்த வசனம் .+ 7:25 உடன் சேர்த்து அச்சிடப்பட்டுள்ளது\.$/);
  });

  it('says a lost verse is missing from the digitised text, not from the manuscripts', () => {
    const notes = verseNotes(localizationFor('en'), CANONICAL_VERSIFICATION);
    expect(notes.lost('BSI')).toMatch(/digitised text it comes from leaves it out/);
    expect(notes.omitted('BSB')).toMatch(/earliest manuscripts/);
  });
});
