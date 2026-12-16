import type { LocaleId } from './locale-id.ts';

/**
 * Everything the pages themselves say, in every language: the words a reader never sees but a
 * crawler and a link preview do.
 *
 * Kept out of `messages/`, which the app bundle ships, because none of this is read at run time —
 * it is baked into one HTML file per language at build time. Kept out of `vite/`, because it is
 * translated copy and belongs with the rest of the translated copy, where a translator will look
 * for it.
 *
 * Every field here is required of every language. A locale that is missing one does not compile,
 * and `completeness.ts` checks the things a type cannot see: that nothing is blank, and that
 * nothing was left in English by accident.
 */

/** The pages that exist in every language. `debug/` is not one: it is unlisted and English-only. */
export const SITE_PAGE_IDS = ['main', 'threads'] as const;
export type SitePageId = (typeof SITE_PAGE_IDS)[number];

/** The path a page occupies under its language, e.g. `''` for the home page, `threads/`. */
export const SITE_PAGE_PATHS: Readonly<Record<SitePageId, string>> = {
  main: '',
  threads: 'threads/',
};

/** What one page's head says. */
export interface PageCopy {
  /** The `<title>`, which is also `og:title` and the Twitter card's title. */
  readonly title: string;
  /** The `<meta name="description">`, which is also `og:description`. */
  readonly description: string;
  /** What a reader without JavaScript is told. */
  readonly noscript: string;
}

/** The picture a link preview shows, per language. */
export interface SocialImage {
  /** The file as it is published, e.g. `social-preview.pt.jpg`. */
  readonly file: string;
  /**
   * The file in `public/` to publish it from, where this language has no picture of its own yet.
   * The build copies it under the name above, so the URL is already the final one and the real
   * picture can replace it later without any link changing.
   */
  readonly from?: string;
  /**
   * Set where `from` is another language's picture. It makes a deliberate stand-in visible in a
   * review, and `completeness.ts` requires it: a picture that merely happens to be identical to
   * English is a mistake, one that says so is a decision.
   */
  readonly placeholder?: true;
  /** `og:image:alt`. Translated from the start, whatever the picture shows: it is text, and it is read aloud. */
  readonly alt: string;
}

export interface SiteCopy {
  /** The site's name in this language, for `og:site_name` and the installed app. */
  readonly siteName: string;
  /**
   * The `hreflang` this language claims, as the base language rather than a region: one set of
   * Portuguese words serves Lisbon and São Paulo, matching `LOCALE_IDS`. Claiming `pt-BR` here
   * would leave a reader in Portugal on the English page in search results.
   */
  readonly hreflang: string;
  /**
   * `og:locale`, which unlike `hreflang` wants a territory. Brazilian Portuguese is the right
   * answer for the text the app ships (the Bíblia Livre), even where `hreflang` is pan-Portuguese.
   */
  readonly ogLocale: string;
  readonly pages: Readonly<Record<SitePageId, PageCopy>>;
  readonly manifest: {
    readonly name: string;
    /** Shown under a home-screen icon, where there is room for very little. */
    readonly shortName: string;
    readonly description: string;
  };
  readonly socialImage: SocialImage;
}

export const SITE_COPY: Readonly<Record<LocaleId, SiteCopy>> = {
  en: {
    siteName: 'Bible Cross-References',
    hreflang: 'en',
    ogLocale: 'en_US',
    pages: {
      main: {
        title: 'Bible Cross-References',
        description:
          'Explore all 344,799 Bible cross-references: every verse on one line with its links as arcs, and every chapter with threads to where its verses connect.',
        noscript:
          'Bible Cross-References draws the 344,799 cross-references between the verses of the Bible. It needs JavaScript to run.',
      },
      threads: {
        title: 'Threads · Bible Cross-References',
        description:
          "Read any chapter of the Bible while threads show where each verse's cross-references land, from Genesis to Revelation.",
        noscript:
          'Threads shows where each verse of a Bible chapter connects across the whole Bible. It needs JavaScript to run.',
      },
    },
    manifest: {
      name: 'Bible Cross-References',
      shortName: 'Cross-Refs',
      description:
        'Every cross-reference in the Bible, drawn as arcs, and every chapter with its threads.',
    },
    socialImage: {
      file: 'social-preview.jpg',
      alt: 'Arcs connecting the verses of the Bible, from Genesis to Revelation, colored by genre',
    },
  },
  ta: {
    siteName: 'வேதாகமக் குறுக்குக் குறிப்புகள்',
    hreflang: 'ta',
    ogLocale: 'ta_IN',
    pages: {
      main: {
        title: 'வேதாகமக் குறுக்குக் குறிப்புகள்',
        description:
          'வேதாகமத்தின் 3,44,799 குறுக்குக் குறிப்புகளையும் ஆராயுங்கள்: ஒவ்வொரு வசனமும் ஒரே கோட்டில், அதன் இணைப்புகள் வளைவுகளாக; ஒவ்வொரு அதிகாரமும் அதன் வசனங்கள் இணையும் இடங்களுக்கான இழைகளுடன்.',
        noscript:
          'வேதாகமக் குறுக்குக் குறிப்புகள், வேதாகம வசனங்களுக்கு இடையிலான 3,44,799 குறுக்குக் குறிப்புகளை வரைகிறது. இது இயங்க JavaScript தேவை.',
      },
      threads: {
        title: 'இழைகள் · வேதாகமக் குறுக்குக் குறிப்புகள்',
        description:
          'ஆதியாகமம் முதல் வெளிப்படுத்தின விசேஷம் வரை, வேதாகமத்தின் எந்த அதிகாரத்தையும் வாசியுங்கள்; ஒவ்வொரு வசனத்தின் குறுக்குக் குறிப்புகள் எங்கே சென்றடைகின்றன என்பதை இழைகள் காட்டும்.',
        noscript:
          'ஒரு வேதாகம அதிகாரத்தின் ஒவ்வொரு வசனமும் முழு வேதாகமத்தில் எங்கே இணைகிறது என்பதை இழைகள் காட்டுகின்றன. இது இயங்க JavaScript தேவை.',
      },
    },
    manifest: {
      name: 'வேதாகமக் குறுக்குக் குறிப்புகள்',
      // A home screen truncates around twelve characters, and Tamil letters are wide; one word
      // says what the app is without being cut.
      shortName: 'குறிப்புகள்',
      description:
        'வேதாகமத்தின் ஒவ்வொரு குறுக்குக் குறிப்பும் வளைவுகளாக, ஒவ்வொரு அதிகாரமும் அதன் இழைகளுடன்.',
    },
    socialImage: {
      file: 'social-preview.ta.jpg',
      // Still the English picture: its title and the book names on it are English pixels. The
      // URL is already the final one, so a Tamil picture can replace it without changing a link.
      from: 'social-preview.jpg',
      placeholder: true,
      alt: 'ஆதியாகமம் முதல் வெளிப்படுத்தின விசேஷம் வரை வேதாகம வசனங்களை இணைக்கும் வளைவுகள், வகைப்படி வண்ணமிடப்பட்டவை',
    },
  },
};
