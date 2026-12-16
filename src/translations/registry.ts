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
    // "Sathiyavedam", the title the digitisation goes by. Readers call it the Old Version or the
    // BSI Bible; the abbreviation says BSI, as for the other Bible Society of India texts.
    name: 'சத்திய வேதாகமம்',
    abbreviation: 'BSI',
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
  // The three below are, like the Tamil Old Version, the Bibles the Bible Society of India
  // publishes and each language's churches read from, in volunteer digitisations of a printed
  // edition. Each wears "BSI", the name readers ask for it by, and is filed under its language.
  malov: {
    id: 'malov',
    // "Sathyavedapusthakam", the title it is printed under.
    name: 'സത്യവേദപുസ്തകം',
    abbreviation: 'BSI',
    language: 'ml',
    direction: 'ltr',
    versification: 'kjv',
    // Published in 1910, so public domain everywhere; the digitisers state the same in every file.
    license: {
      name: 'Public domain',
      url: 'https://archive.org/details/Sathyavedapusthakam_1910',
      publicDomain: true,
    },
    attribution:
      'Scripture text: സത്യവേദപുസ്തകം — the Malayalam Bible (Sathyavedapusthakam), 1910 ' +
      'edition, published by the British and Foreign Bible Society and today by the Bible ' +
      'Society of India; public domain. Digitised in modern script by volunteers of The Free ' +
      'Bible Foundation (TFBF), ' +
      'https://github.com/tfbf/Bible-Malayalam-Sathyavedapusthakam-1910. Changed: set in KJV ' +
      'verse numbering where the edition numbers differently, with the passages it prints as ' +
      'one verse kept together, and the brackets it sets around a doubtful passage repeated ' +
      'on each of its verses; no word was altered.',
    homepage: 'https://github.com/tfbf/Bible-Malayalam-Sathyavedapusthakam-1910',
    access: 'bundled',
  },
  telov: {
    id: 'telov',
    // "Parishuddha Grantham", the Holy Bible.
    name: 'పరిశుద్ధ గ్రంథము',
    abbreviation: 'BSI',
    language: 'te',
    direction: 'ltr',
    versification: 'kjv',
    // Published in 1929, so public domain; not marked `publicDomain`, because the digitisers'
    // MIT notice has to travel with every copy and a narrow screen must not drop it.
    license: {
      name: 'Public domain',
      url: 'https://github.com/tfbf/Bible-Telugu-1929',
    },
    attribution:
      'Scripture text: పరిశుద్ధ గ్రంథము — the Telugu Bible (Old Version), 1929 edition, ' +
      'published today by the Bible Society of India; public domain. Digitised by The Free ' +
      'Bible Foundation (TFBF), © 2019, MIT licence, ' +
      'https://github.com/tfbf/Bible-Telugu-1929. Changed: set in KJV verse numbering where ' +
      'the edition or the digitisation numbers differently, with the passages it prints as ' +
      'one verse kept together, and footnote numbers whose notes the digitisation lacks taken ' +
      'out; no word was altered. The digitisation has no text for Hebrews 13:25.',
    homepage: 'https://github.com/tfbf/Bible-Telugu-1929',
    access: 'bundled',
  },
  kanov: {
    id: 'kanov',
    // "Sathyavedavu", the title the Old Version is known by.
    name: 'ಸತ್ಯವೇದವು',
    abbreviation: 'BSI',
    language: 'kn',
    direction: 'ltr',
    versification: 'kjv',
    // Published in 1951. As with the Tamil Old Version, public domain in India is what can be
    // said; elsewhere it is less certain, so the credit is never the one a narrow screen drops.
    license: {
      name: 'Public domain in India',
      url: 'https://github.com/tfbf/Bible-Kannada-1951',
    },
    attribution:
      'Scripture text: ಸತ್ಯವೇದವು — the Kannada Bible (Old Version), published by the Bible ' +
      'Society of India and Ceylon in 1951; public domain in India. Digitised by The Free ' +
      'Bible Foundation (TFBF), https://github.com/tfbf/Bible-Kannada-1951. Changed: verse ' +
      'numbers and markup the digitisation has wrong read as the edition prints them, and set ' +
      'in KJV verse numbering with the passages it prints as one verse kept together; the ' +
      'anusvara typed as a zero read as the anusvara; stray brackets taken out; section ' +
      'headings left out, and with them the psalm titles, which the digitisation marks as ' +
      'headings; no word was altered. The digitisation has no text for seven verses, and some ' +
      'words carry its typing errors.',
    homepage: 'https://github.com/tfbf/Bible-Kannada-1951',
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
