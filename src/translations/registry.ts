import type { TranslationId } from '../core/datasets/ids.ts';
import type { TranslationManifest } from './translation-manifest.ts';

const TRANSLATIONS: Readonly<Record<TranslationId, TranslationManifest>> = {
  bsb: {
    id: 'bsb',
    name: 'Berean Standard Bible',
    abbreviation: 'BSB',
    language: 'en',
    direction: 'ltr',
    versification: 'kjv',
    license: { name: 'Public domain', url: 'https://berean.bible/terms.htm', publicDomain: true },
    attribution: 'Scripture text: Berean Standard Bible (BSB), dedicated to the public domain.',
    homepage: 'https://berean.bible/',
    access: 'bundled',
  },
  kjv: {
    id: 'kjv',
    name: 'King James Version',
    abbreviation: 'KJV',
    language: 'en',
    direction: 'ltr',
    versification: 'kjv',
    license: {
      name: 'Public domain',
      url: 'https://ebible.org/Scriptures/details.php?id=eng-kjv2006',
      publicDomain: true,
    },
    // The United Kingdom is the exception to "public domain", and the app says so wherever the
    // translation is chosen: rights there are a perpetual royal patent, not an expiring copyright.
    attribution:
      'Scripture text: King James Version (Authorized Version), the 1769 text. Public domain in ' +
      'the United States and most of the world; in the United Kingdom, letters patent reserve ' +
      'the right to print it to the Crown’s patentees — Cambridge University Press, Oxford ' +
      'University Press and Collins.',
    homepage: 'https://ebible.org/Scriptures/details.php?id=eng-kjv2006',
    access: 'bundled',
  },
  tamov: {
    id: 'tamov',
    // "Sathiyavedam", the title the digitisation goes by. Readers call it the Old Version (OV) or
    // the BSI Bible, which is what the abbreviation says.
    name: 'சத்திய வேதாகமம்',
    abbreviation: 'OV',
    language: 'ta',
    direction: 'ltr',
    versification: 'kjv',
    // Not marked `publicDomain`: the status is stated for India, and the digitisers' MIT notice
    // has to travel with every copy, so the credit is never the one a narrow screen drops.
    license: {
      name: 'Public domain in India',
      url: 'https://archive.org/details/Tamil-Bible-BSI-OV-1957',
    },
    attribution:
      'Scripture text: சத்திய வேதாகமம் — the Tamil Bible Old Version (OV), published by the ' +
      'Bible Society of India and Ceylon in 1957; public domain in India. Digitised by The Free ' +
      'Bible Foundation (TFBF), © 2019, MIT licence, ' +
      'https://github.com/tfbf/Bible-Tamil-Sathiyavedam-1957. Changed: HTML entities decoded in ' +
      '13 verses, the edition’s own verse numbers taken out of 2, a stray character out of ' +
      'Genesis 4:1, and spacing tidied; no word was altered. The digitisation leaves out the ' +
      'psalm titles.',
    homepage: 'https://github.com/tfbf/Bible-Tamil-Sathiyavedam-1957',
    access: 'bundled',
  },
  tamirv: {
    id: 'tamirv',
    // The name eBible and the publisher give it in Tamil: a transliteration of the English one,
    // which is also how Tamil readers ask for it.
    name: 'இண்டியன் ரிவைஸ்டு வெர்ஸன்',
    abbreviation: 'IRV',
    language: 'ta',
    direction: 'ltr',
    versification: 'kjv',
    license: {
      name: 'CC BY-SA 4.0',
      url: 'https://creativecommons.org/licenses/by-sa/4.0/',
    },
    // CC BY-SA asks for the rights holder, the licence, a link to it and a note of what was
    // changed. The edition's 3 John 1:15 is the second half of the KJV's 1:14, which is the
    // numbering the app indexes every verse by, so the two are joined.
    attribution:
      'Scripture text: இண்டியன் ரிவைஸ்டு வெர்ஸன் — Indian Revised Version (IRV) Tamil, ' +
      '© 2017, 2019 Bridge Connectivity ' +
      'Solutions Pvt. Ltd., https://ebible.org/Scriptures/details.php?id=tamirv, licensed under ' +
      'CC BY-SA 4.0. Changed: 3 John 1:15 was joined to 1:14, as the KJV numbers it; no word ' +
      'was altered.',
    homepage: 'https://ebible.org/Scriptures/details.php?id=tamirv',
    access: 'bundled',
  },
  orig: {
    id: 'orig',
    // Each language's name for itself, so the picker shows what the text is in before it is
    // opened; the menu files it under the same heading (see `TranslationMenu.tsx`).
    name: 'עברית · Ἑλληνικά',
    abbreviation: 'HEB/GRK',
    // `mul`, the language code for "multiple languages": the Old Testament is Hebrew and the
    // New is Greek, and no single tag would be true of the whole.
    language: 'mul',
    direction: 'auto',
    versification: 'kjv',
    // The Hebrew is CC BY (STEPBible's corrections and word division); the Greek is public
    // domain. The stricter of the two is the one to name.
    license: { name: 'CC BY 4.0', url: 'https://creativecommons.org/licenses/by/4.0/' },
    attribution:
      'Scripture text: עברית · Ἑλληνικά. Old Testament: the Hebrew of the Leningrad Codex ' +
      '(Westminster Leningrad Codex 4.20, public domain), as corrected by Tyndale House and ' +
      'published by STEP Bible (CC BY 4.0), https://STEPBible.github.io/STEPBible-Data. New ' +
      'Testament: the Greek Textus Receptus (public domain), ' +
      'https://ebible.org/Scriptures/details.php?id=grctr. Changed: the Hebrew is reassembled ' +
      'from STEP Bible’s word-by-word text into KJV verse numbering, with each psalm’s title ' +
      'opening its first verse, and the words STEP Bible marks as reconstructed from the ' +
      'Septuagint are left out.',
    homepage: 'https://STEPBible.github.io/STEPBible-Data',
    access: 'bundled',
  },
};

/** Every translation the app can show, in the order the picker lists them. */
export const TRANSLATION_MANIFESTS: readonly TranslationManifest[] = Object.values(TRANSLATIONS);

/** The translation shown when the user has not picked one. */
export const DEFAULT_TRANSLATION_ID: TranslationId = 'bsb';

export function getTranslationManifest(id: TranslationId): TranslationManifest {
  return TRANSLATIONS[id];
}
