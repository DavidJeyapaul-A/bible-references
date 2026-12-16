import { describe, expect, it } from 'vitest';
import { GENRES } from '../core/bible/genres.ts';
import { toPassageOsisId } from '../core/bible/passage.ts';
import { KJV_VERSIFICATION as kjv } from '../core/bible/versification.ts';
import { LOCALE_IDS, type LocaleId } from '../i18n/locale-id.ts';
import { TRANSLATION_MANIFESTS, DEFAULT_TRANSLATION_ID } from '../translations/registry.ts';
import { DEFAULT_LINK_FILTER, VOTE_THRESHOLDS } from '../visualizations/shared/link-filter.ts';
import { defaultTranslationFor } from '../translations/default-for-locale.ts';
import {
  explorerUrl,
  localeUpgradeUrl,
  parseExplorerUrl,
  plainLocaleFor,
  type ViewRoute,
} from './explorer-location.ts';

/**
 * The URL is this app's only saved state, and readers share it: a link to a verse goes into a
 * message, a bookmark, a tweet, a sermon handout. Nobody can edit those once they are sent, so
 * the shapes below are a contract rather than a description.
 *
 * **A failure here means a link somebody already saved has stopped working.** That is almost
 * never the right change: fix the code instead. Adding a row is free and always welcome; editing
 * or deleting one needs a reason that survives the question "whose bookmark does this break?".
 */

const ROUTES: readonly [ViewRoute<'arcs'>, ViewRoute<'threads'>] = [
  { id: 'arcs', path: '' },
  { id: 'threads', path: 'threads/' },
];

/** The deployed base path, which every real link carries. */
const BASE = '/bible-cross-references/';

interface UrlState {
  readonly view: 'arcs' | 'threads';
  readonly ref: string | null;
  readonly minVotes: number;
  readonly hidden: readonly string[];
  readonly translation: string;
  readonly locale: string;
}

function read(url: string, base = BASE, preferredLocale: LocaleId = 'en'): UrlState {
  const location = parseExplorerUrl(
    new URL(url, 'https://trekhleb.dev'),
    base,
    ROUTES,
    kjv,
    // The same resolver the app uses, so a URL naming a language means that language's Bible
    // here too. Hard-coding the default instead made this file assert that `?lang=ta` shows the
    // English text, which is not what a reader sees.
    defaultTranslationFor,
    preferredLocale,
  );
  return {
    view: location.view,
    ref: location.passage === null ? null : toPassageOsisId(location.passage, kjv),
    minVotes: location.filter.minVotes,
    hidden: [...location.filter.hiddenGenres].sort(),
    translation: location.translation,
    locale: location.locale,
  };
}

/** What a plain visit to the site means, which every row below starts from. */
const DEFAULTS: UrlState = {
  view: 'arcs',
  ref: null,
  minVotes: 4,
  hidden: [],
  translation: 'bsb',
  locale: 'en',
};

const SAVED: readonly (readonly [string, Partial<UrlState>])[] = [
  // The bare site, in all the shapes a host and a browser produce.
  ['/bible-cross-references/', {}],
  ['/bible-cross-references/index.html', {}],
  ['/bible-cross-references/?', {}],

  // The second view, including the two paths a static host answers for it.
  ['/bible-cross-references/threads/', { view: 'threads' }],
  ['/bible-cross-references/threads', { view: 'threads' }],
  ['/bible-cross-references/threads/index.html', { view: 'threads' }],

  // A verse and a chapter — the two things a reader links to most.
  ['/bible-cross-references/?ref=John.3.16', { ref: 'John.3.16' }],
  ['/bible-cross-references/?ref=Gen.1.1', { ref: 'Gen.1.1' }],
  ['/bible-cross-references/?ref=Isa.53', { ref: 'Isa.53' }],
  ['/bible-cross-references/?ref=Ps.23', { ref: 'Ps.23' }],
  ['/bible-cross-references/?ref=Rev.22.21', { ref: 'Rev.22.21' }],
  ['/bible-cross-references/threads/?ref=John.3.16', { view: 'threads', ref: 'John.3.16' }],

  // The filter.
  ['/bible-cross-references/?votes=all', { minVotes: -Infinity }],
  ['/bible-cross-references/?votes=0', { minVotes: 0 }],
  ['/bible-cross-references/?votes=1', { minVotes: 1 }],
  ['/bible-cross-references/?votes=2', { minVotes: 2 }],
  ['/bible-cross-references/?votes=3', { minVotes: 3 }],
  ['/bible-cross-references/?votes=4', { minVotes: 4 }],
  ['/bible-cross-references/?votes=5', { minVotes: 5 }],
  ['/bible-cross-references/?votes=10', { minVotes: 10 }],
  ['/bible-cross-references/?votes=20', { minVotes: 20 }],
  ['/bible-cross-references/?votes=50', { minVotes: 50 }],
  ['/bible-cross-references/?votes=100', { minVotes: 100 }],
  ['/bible-cross-references/?hide=law', { hidden: ['law'] }],
  ['/bible-cross-references/?hide=law,history,poetry', { hidden: ['history', 'law', 'poetry'] }],
  ['/bible-cross-references/?hide=major-prophets', { hidden: ['major-prophets'] }],
  ['/bible-cross-references/?hide=minor-prophets', { hidden: ['minor-prophets'] }],
  ['/bible-cross-references/?hide=gospels', { hidden: ['gospels'] }],
  ['/bible-cross-references/?hide=acts', { hidden: ['acts'] }],
  ['/bible-cross-references/?hide=pauline-epistles', { hidden: ['pauline-epistles'] }],
  ['/bible-cross-references/?hide=general-epistles', { hidden: ['general-epistles'] }],
  ['/bible-cross-references/?hide=revelation', { hidden: ['revelation'] }],
  [
    // Every genre hidden at once, which the legend lets a reader do.
    '/bible-cross-references/?hide=law,history,poetry,major-prophets,minor-prophets,gospels,acts,pauline-epistles,general-epistles,revelation',
    {
      hidden: [
        'acts',
        'general-epistles',
        'gospels',
        'history',
        'law',
        'major-prophets',
        'minor-prophets',
        'pauline-epistles',
        'poetry',
        'revelation',
      ],
    },
  ],

  // The translation.
  ['/bible-cross-references/?t=kjv', { translation: 'kjv' }],
  ['/bible-cross-references/?t=bsb', { translation: 'bsb' }],
  ['/bible-cross-references/?t=tamirv', { translation: 'tamirv' }],
  ['/bible-cross-references/?t=tamov', { translation: 'tamov' }],
  ['/bible-cross-references/?t=orig', { translation: 'orig' }],
  ['/bible-cross-references/?t=malov', { translation: 'malov' }],
  ['/bible-cross-references/?t=telov', { translation: 'telov' }],
  ['/bible-cross-references/?t=kanov', { translation: 'kanov' }],

  // The language in the query, which is how every link shared before the language paths
  // existed names it. These are the rows that must never change: they are in people's
  // bookmarks, in messages nobody can edit, and in a Tamil reader's WhatsApp history.
  // The Tamil Bible comes with the Tamil interface for a reader who chose neither.
  ['/bible-cross-references/?lang=ta', { locale: 'ta', translation: 'tamov' }],
  ['/bible-cross-references/?lang=en', { locale: 'en' }],
  [
    '/bible-cross-references/threads/?lang=ta&ref=John.3.16',
    { view: 'threads', ref: 'John.3.16', locale: 'ta', translation: 'tamov' },
  ],

  // The language in the path, which is where a link shared from now on carries it: a static
  // host serves one file per path, so this is the only shape whose title, description and
  // preview card are Tamil before any JavaScript has run.
  ['/bible-cross-references/ta/', { locale: 'ta', translation: 'tamov' }],
  ['/bible-cross-references/ta', { locale: 'ta', translation: 'tamov' }],
  ['/bible-cross-references/ta/index.html', { locale: 'ta', translation: 'tamov' }],
  ['/bible-cross-references/ta/threads/', { view: 'threads', locale: 'ta', translation: 'tamov' }],
  [
    '/bible-cross-references/ta/threads/index.html',
    { view: 'threads', locale: 'ta', translation: 'tamov' },
  ],
  [
    '/bible-cross-references/ta/?ref=John.3.16',
    { ref: 'John.3.16', locale: 'ta', translation: 'tamov' },
  ],
  ['/bible-cross-references/ta/?t=kjv', { locale: 'ta', translation: 'kjv' }],
  [
    '/bible-cross-references/ta/threads/?ref=John.3.16&votes=10&hide=law,acts&t=kjv',
    {
      view: 'threads',
      ref: 'John.3.16',
      minVotes: 10,
      hidden: ['acts', 'law'],
      translation: 'kjv',
      locale: 'ta',
    },
  ],
  // The path wins over a query that disagrees with it. The file served at this path was
  // written in Tamil — its title, its description and its `lang` were settled before the
  // app ran — and no parameter can change what a crawler or a preview already read. Nothing
  // saved is affected: no link predates the paths, so none carries both.
  ['/bible-cross-references/ta/?lang=en', { locale: 'ta', translation: 'tamov' }],
  // `/en/` is not a language path: English is served from the bare base, and no such file is
  // ever written. It reads as the home view, which is what the host would serve anyway.
  ['/bible-cross-references/en/', {}],

  // Everything at once, in both orders a URL can carry them.
  [
    '/bible-cross-references/threads/?ref=John.3.16&votes=10&hide=law,acts&t=kjv&lang=ta',
    {
      view: 'threads',
      ref: 'John.3.16',
      minVotes: 10,
      hidden: ['acts', 'law'],
      translation: 'kjv',
      locale: 'ta',
    },
  ],
  [
    '/bible-cross-references/threads/?lang=ta&t=kjv&hide=acts,law&votes=10&ref=John.3.16',
    {
      view: 'threads',
      ref: 'John.3.16',
      minVotes: 10,
      hidden: ['acts', 'law'],
      translation: 'kjv',
      locale: 'ta',
    },
  ],

  // A link that picked up a tracking parameter on its way through a social network.
  ['/bible-cross-references/?ref=John.3.16&utm_source=twitter', { ref: 'John.3.16' }],
  ['/bible-cross-references/?ref=John.3.16#anything', { ref: 'John.3.16' }],
];

describe('saved URLs keep working', () => {
  it.each(SAVED)('%s', (url, expected) => {
    expect(read(url)).toEqual({ ...DEFAULTS, ...expected });
  });

  it('covers every view, every vote threshold, every genre and every language', () => {
    // A new one of any of these without a row above means this contract has a blind spot.
    const rows = SAVED.map(([url]) => url).join(' ');
    for (const route of ROUTES.slice(1)) {
      expect(rows).toContain(route.path);
    }
    for (const threshold of VOTE_THRESHOLDS) {
      expect(rows).toMatch(
        new RegExp(`votes=${threshold === -Infinity ? 'all' : String(threshold)}\\b`),
      );
    }
    for (const { id } of GENRES) {
      expect(rows).toContain(id);
    }
    for (const id of LOCALE_IDS) {
      expect(rows).toContain(`lang=${id}`);
    }
    // And every language that has a path of its own has a row for it, so that adding a
    // language without pinning its URLs fails here rather than in somebody's bookmark.
    for (const id of LOCALE_IDS.filter((locale) => locale !== 'en')) {
      expect(rows).toContain(`/${id}/`);
    }
    for (const { id } of TRANSLATION_MANIFESTS) {
      expect(rows).toContain(`t=${id}`);
    }
  });
});

describe('a URL the app builds reads back as itself', () => {
  it.each(SAVED)('%s', (url) => {
    const state = read(url);
    const location = parseExplorerUrl(
      new URL(url, 'https://trekhleb.dev'),
      BASE,
      ROUTES,
      kjv,
      defaultTranslationFor,
      'en',
    );
    const route = ROUTES.find((candidate) => candidate.id === location.view) ?? ROUTES[0];
    // `null` keeps the translation in the URL whatever it is, which is what a shared link needs.
    const rebuilt = explorerUrl(route, location, BASE, kjv, null, null);
    expect(read(rebuilt)).toEqual(state);
  });
});

/**
 * The other half of the contract: what the app *writes*.
 *
 * Reading back what we just wrote only proves the two halves agree with each other. It passes
 * just as happily if every emitted URL grows a redundant parameter or changes its spelling —
 * and because the offline cache means a sizeable share of readers are still running the previous
 * release, a silently changed emission format produces links the deployed app cannot read. So
 * these are pinned as literals: if one changes, say why.
 */
describe('the URLs the app emits', () => {
  const HOME = ROUTES[0];
  const place = (over: Partial<Parameters<typeof explorerUrl>[1]> = {}) => ({
    passage: null,
    filter: DEFAULT_LINK_FILTER,
    translation: DEFAULT_TRANSLATION_ID,
    locale: 'en' as LocaleId,
    ...over,
  });

  it('leaves a plain link plain', () => {
    expect(explorerUrl(HOME, place(), BASE, kjv)).toBe(BASE);
  });

  it('names a passage', () => {
    const passage = { kind: 'chapter', book: 'Isa', chapter: 53 } as const;
    expect(explorerUrl(HOME, place({ passage }), BASE, kjv)).toBe(`${BASE}?ref=Isa.53`);
  });

  it('omits the language a reader would land on anyway, and keeps one they would not', () => {
    // The whole point of `plainLocaleFor`: for a reader whose own language is English, `?lang=en`
    // is noise; for a reader whose own language is Tamil, dropping it changes what the link
    // means — they would reopen it in Tamil. English has no path of its own, so it is still
    // the query that carries it.
    expect(
      explorerUrl(HOME, place({ locale: 'en' }), BASE, kjv, DEFAULT_TRANSLATION_ID, 'en'),
    ).toBe(BASE);
    expect(
      explorerUrl(HOME, place({ locale: 'en' }), BASE, kjv, DEFAULT_TRANSLATION_ID, null),
    ).toBe(`${BASE}?lang=en`);
  });

  it('writes any other language as a path, not a parameter', () => {
    // Changed deliberately, and the one change in this file's emission format: a `?lang=ta`
    // link opens in Tamil but previews in English everywhere it is shared, because a
    // static host serves the same English file for every query. The path selects the
    // Tamil file instead. Links already written keep working — `SAVED` pins them — and
    // `localeUpgradeUrl` moves them to this shape when one is opened.
    expect(
      explorerUrl(HOME, place({ locale: 'ta' }), BASE, kjv, DEFAULT_TRANSLATION_ID, 'en'),
    ).toBe(`${BASE}ta/`);
    expect(explorerUrl(ROUTES[1], place({ locale: 'ta' }), BASE, kjv)).toBe(`${BASE}ta/threads/`);
    // The path says it, so the query does not repeat it.
    expect(
      explorerUrl(HOME, place({ locale: 'ta' }), BASE, kjv, DEFAULT_TRANSLATION_ID, null),
    ).not.toContain('lang=');
  });

  it('keeps the whole state in the order readers have in their bookmarks', () => {
    const passage = { kind: 'chapter', book: 'Isa', chapter: 53 } as const;
    expect(
      explorerUrl(
        ROUTES[1],
        place({
          passage,
          translation: 'kjv',
          locale: 'ta',
          filter: { minVotes: 10, hiddenGenres: new Set(['law', 'acts'] as const) },
        }),
        BASE,
        kjv,
        null,
        null,
      ),
      // The language moved from `lang=ta` into the path; everything else is exactly as it was.
    ).toBe(`${BASE}ta/threads/?ref=Isa.53&t=kjv&votes=10&hide=law,acts`);
  });
});

/**
 * Links shared before the language paths existed, quietly brought up to date.
 *
 * They keep working untouched — `SAVED` is the proof — but the shape a reader goes on to copy
 * out of the address bar should be the one that previews in their language. This moves the
 * language and nothing else: a tracking parameter, a fragment and the order of everything else
 * survive, because the reader did not ask for their link to be tidied.
 */
describe('an old link upgrades itself', () => {
  const upgrade = (url: string) =>
    localeUpgradeUrl(new URL(url, 'https://trekhleb.dev'), BASE, ROUTES);

  it('moves the language into the path', () => {
    expect(upgrade(`${BASE}?lang=ta`)).toBe(`${BASE}ta/`);
    expect(upgrade(`${BASE}threads/?lang=ta`)).toBe(`${BASE}ta/threads/`);
    expect(upgrade(`${BASE}?lang=ta&ref=John.3.16`)).toBe(`${BASE}ta/?ref=John.3.16`);
  });

  it('keeps everything else the link was carrying', () => {
    expect(upgrade(`${BASE}?lang=ta&ref=John.3.16&utm_source=whatsapp`)).toBe(
      `${BASE}ta/?ref=John.3.16&utm_source=whatsapp`,
    );
    expect(upgrade(`${BASE}?lang=ta&ref=John.3.16#verse`)).toBe(`${BASE}ta/?ref=John.3.16#verse`);
    expect(upgrade(`${BASE}threads/?lang=ta&votes=10&hide=law,acts`)).toBe(
      `${BASE}ta/threads/?votes=10&hide=law,acts`,
    );
  });

  it('leaves alone anything with nothing to move', () => {
    expect(upgrade(BASE)).toBeNull();
    expect(upgrade(`${BASE}?ref=John.3.16`)).toBeNull();
    // English has no path of its own, so `?lang=en` stays where it is: it is not noise, it is
    // what stops a Tamil reader's own preference taking over an English link.
    expect(upgrade(`${BASE}?lang=en`)).toBeNull();
    expect(upgrade(`${BASE}?lang=fr`)).toBeNull();
    // Already in the new shape.
    expect(upgrade(`${BASE}ta/`)).toBeNull();
    expect(upgrade(`${BASE}ta/?lang=ta`)).toBeNull();
  });

  it('refuses to invent a path this app does not serve', () => {
    // Each of these used to be rewritten into something the host does not have: another
    // deployment's page became this one's home, a doubled slash became a 404, and `/en/`
    // — which is not a language path — became `/ta/en/`.
    expect(upgrade('/somewhere-else/?lang=ta')).toBeNull();
    expect(upgrade('/bible-cross-references?lang=ta')).toBeNull();
    expect(upgrade(`${BASE}/threads/?lang=ta`)).toBeNull();
    expect(upgrade(`${BASE}en/?lang=ta`)).toBeNull();
    expect(upgrade(`${BASE}no-such-page/?lang=ta`)).toBeNull();
  });

  it('upgrades the paths it does serve, however they are spelled', () => {
    expect(upgrade(`${BASE}index.html?lang=ta`)).toBe(`${BASE}ta/`);
    expect(upgrade(`${BASE}threads?lang=ta`)).toBe(`${BASE}ta/threads/`);
    expect(upgrade(`${BASE}threads/index.html?lang=ta`)).toBe(`${BASE}ta/threads/`);
  });

  it('upgrades to a URL that reads back as the same place', () => {
    for (const url of [
      `${BASE}?lang=ta`,
      `${BASE}threads/?lang=ta&ref=John.3.16&t=kjv&votes=10`,
      `${BASE}?lang=ta&ref=Isa.53&hide=law`,
    ]) {
      const upgraded = upgrade(url);
      expect(upgraded).not.toBeNull();
      expect(read(upgraded ?? url)).toEqual(read(url));
    }
  });
});

describe('an explicit language survives the app rebuilding the address', () => {
  it("does not quietly revert to the reader's own language", () => {
    // A Tamil reader opens an English link and clicks one verse. Before `plainLocaleFor`,
    // `lang=en` was dropped here and the next read filled the gap from their own preference, so
    // the interface turned Tamil under them.
    const link = `${BASE}?lang=en&ref=John.3.16`;
    const opened = parseExplorerUrl(
      new URL(link, 'https://trekhleb.dev'),
      BASE,
      ROUTES,
      kjv,
      defaultTranslationFor,
      'ta',
    );
    expect(opened.locale).toBe('en');
    const rebuilt = explorerUrl(ROUTES[0], opened, BASE, kjv, null, plainLocaleFor('ta'));
    expect(rebuilt).toContain('lang=en');
    expect(read(rebuilt, BASE, 'ta').locale).toBe('en');
  });
});

describe('a hostile URL cannot reach the page', () => {
  // Every parameter is read into a closed set of values, so there is nothing to escape into: the
  // worst a crafted link can do is name something the app does not have and be ignored.
  const ATTACKS = [
    '/bible-cross-references/?ref=<script>alert(1)</script>',
    '/bible-cross-references/?ref=javascript:alert(1)',
    "/bible-cross-references/?ref=');alert(1);//",
    '/bible-cross-references/?ref=John.3.16"><img src=x onerror=alert(1)>',
    '/bible-cross-references/?ref=../../../../etc/passwd',
    '/bible-cross-references/?ref=%2e%2e%2f%2e%2e%2fetc%2fpasswd',
    '/bible-cross-references/?t=javascript:alert(1)',
    '/bible-cross-references/?t=https://evil.example/steal',
    '/bible-cross-references/?lang=javascript:alert(1)',
    '/bible-cross-references/?lang=../../en',
    '/bible-cross-references/?hide=<script>',
    '/bible-cross-references/?votes=Infinity',
    '/bible-cross-references/?votes=1e999',
    '/bible-cross-references/?votes[]=1',
    '/bible-cross-references/?__proto__=polluted',
    '/bible-cross-references/?constructor=polluted',
    '/bible-cross-references/?ref=__proto__',
    '/bible-cross-references/?ref=constructor',
  ];

  it.each(ATTACKS)('%s falls back to a safe default', (url) => {
    expect(read(url)).toEqual(DEFAULTS);
  });

  it('leaves Object.prototype alone', () => {
    read('/bible-cross-references/?__proto__[polluted]=yes&ref=__proto__');
    expect(({} as Record<string, unknown>)['polluted']).toBeUndefined();
  });

  it.each([
    ['a long run of letters', 'a'.repeat(50_000)],
    // The shape that actually backtracks. The book group is `[letters…]*?` followed by `\\s*`,
    // and both can match a space, so a run of them is quadratic: measured at ~270ms for 20k and
    // ~2s for 50k against the pattern directly. `?ref=` is read by the OSIS parser rather than
    // this one, and the search box is capped — but the cap is the only thing standing here, so
    // this pins the cost rather than trusting that nobody ever removes it.
    ['a long run of spaces', `a${' '.repeat(50_000)}x`],
    ['spaces and dots', `a${' .'.repeat(20_000)}x`],
    ['a long run of digits', '9'.repeat(50_000)],
  ])('reads %s without hanging', (_name, value) => {
    const started = performance.now();
    expect(read(`/bible-cross-references/?ref=${encodeURIComponent(value)}`)).toEqual(DEFAULTS);
    expect(performance.now() - started).toBeLessThan(2000);
  });

  it('ignores a parameter it has never heard of', () => {
    expect(read('/bible-cross-references/?ref=John.3.16&admin=true&debug=1')).toEqual({
      ...DEFAULTS,
      ref: 'John.3.16',
    });
  });
});

describe('a URL from another deployment', () => {
  it('shows the home view when the path is outside the base', () => {
    expect(read('/somewhere-else/?ref=John.3.16').view).toBe('arcs');
  });

  it('still reads the query, because the parameters do not depend on the path', () => {
    expect(read('/somewhere-else/?ref=John.3.16').ref).toBe('John.3.16');
  });
});
