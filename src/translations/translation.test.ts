import { describe, expect, it } from 'vitest';
import { CANONICAL_VERSIFICATION } from '../core/bible/versification.ts';
import { createTranslationFile, verseIndex } from '../test-utils/fixtures.ts';
import { getTranslationManifest } from './registry.ts';
import { normalizeForSearch, Translation } from './translation.ts';
import { verseTextOrNote } from './verse-text.ts';

const JOHN_3_16 = verseIndex('John', 3, 16);
const MATT_17_21 = verseIndex('Matt', 17, 21);

function createTranslation() {
  return new Translation(
    getTranslationManifest('bsb'),
    CANONICAL_VERSIFICATION,
    createTranslationFile(
      new Map([
        [JOHN_3_16, 'For God so loved the world…'],
        [MATT_17_21, ''],
        [0, 'In the beginning God’s Spirit…'],
      ]),
    ),
  );
}

describe('Translation', () => {
  it('returns verse texts and flags omitted verses', () => {
    const translation = createTranslation();
    expect(translation.verseCount).toBe(31102);
    expect(translation.verseText(JOHN_3_16)).toBe('For God so loved the world…');
    expect(translation.isOmitted(MATT_17_21)).toBe(true);
    expect(translation.isOmitted(JOHN_3_16)).toBe(false);
  });

  it('tells a verse printed with a neighbour, and one its source lost, from an omitted one', () => {
    const verses = createTranslationFile(
      new Map([
        [1, ''],
        [2, ''],
      ]),
    ).verses;
    const translation = new Translation(getTranslationManifest('telov'), CANONICAL_VERSIFICATION, {
      ...createTranslationFile(),
      verses,
      printedWith: [[1, 0]],
      lost: [2],
    });
    expect(translation.printedWith(1)).toBe(0);
    expect(translation.printedWith(0)).toBeUndefined();
    expect(translation.isLost(2)).toBe(true);
    expect(translation.isOmitted(1)).toBe(false);
    expect(translation.isOmitted(2)).toBe(false);

    const notes = {
      omitted: (abbreviation: string) => `Omitted in the ${abbreviation}.`,
      lost: (abbreviation: string) => `Lost from the ${abbreviation}.`,
      printedWith: (abbreviation: string, carrier: number) =>
        `With verse ${String(carrier)} in the ${abbreviation}.`,
    };
    expect(verseTextOrNote(translation, 0, notes)).toBe(translation.verseText(0));
    expect(verseTextOrNote(translation, 1, notes)).toBe('With verse 0 in the BSI.');
    expect(verseTextOrNote(translation, 1, notes, { withCarrier: true })).toBe(
      `With verse 0 in the BSI. ${translation.verseText(0)}`,
    );
    expect(verseTextOrNote(translation, 2, notes)).toBe('Lost from the BSI.');
    expect(verseTextOrNote(createTranslation(), MATT_17_21, notes)).toBe('Omitted in the BSB.');
  });

  it('rejects text with the wrong number of verses', () => {
    const file = { ...createTranslationFile(), verses: ['only one verse'] };
    expect(
      () => new Translation(getTranslationManifest('bsb'), CANONICAL_VERSIFICATION, file),
    ).toThrow('has 1 verses, expected 31102');
  });

  it('searches case-insensitively, ignoring quote styles', () => {
    const translation = createTranslation();
    expect(translation.search("GOD'S", 10)).toEqual({ totalCount: 1, verses: [0] });
    expect(translation.search('god', 10).verses).toEqual([0, JOHN_3_16]);
  });

  it('limits results but reports the total', () => {
    const result = createTranslation().search('verse number', 3);
    expect(result.verses).toEqual([1, 2, 3]);
    expect(result.totalCount).toBe(31102 - 3);
  });

  it('returns nothing for a blank query', () => {
    expect(createTranslation().search('   ', 10)).toEqual({ totalCount: 0, verses: [] });
  });
});

describe('normalizeForSearch', () => {
  it('normalizes case, quotes and whitespace', () => {
    expect(normalizeForSearch('  “Lord’s”   Prayer ')).toBe('"lord\'s" prayer');
  });
});

describe("searching text that carries the translators' brackets", () => {
  it('finds a phrase that runs through a supplied word', () => {
    // The KJV sets supplied words in brackets — `The LORD [is] my shepherd`. Nobody types them.
    expect(normalizeForSearch('The LORD [is] my shepherd')).toBe('the lord is my shepherd');
  });

  it('finds one in the Portuguese text too', () => {
    expect(normalizeForSearch('ele[ antes] possuía')).toBe('ele antes possuía');
  });

  it('still folds case and quote styles', () => {
    expect(normalizeForSearch('God’s [own] “Son”')).toBe('god\'s own "son"');
  });
});
