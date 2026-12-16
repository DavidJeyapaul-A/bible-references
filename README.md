# Bible Cross-References · வேதாகமக் குறுக்குக் குறிப்புகள்

[![Bible Cross-References: 344,799 connections between 31,102 verses, from Genesis to Revelation](public/social-preview.jpg)](https://davidjeyapaul-a.github.io/bible-references/)

See how the Bible is woven together, and read any passage with its connections in view — in
English, in Tamil, Malayalam, Telugu or Kannada, or in the Hebrew and Greek it was written in.

**▶ [Open Bible Cross-References](https://davidjeyapaul-a.github.io/bible-references/)**

This is a fork of Oleksii Trekhleb's
[Bible Cross-References](https://github.com/trekhleb/bible-cross-references) (MIT), which built the
visualizations, the data pipeline and nearly everything described here. This fork narrows the app
to English and Tamil — Tamil Bibles and a Tamil interface — adds the Bible Society of India's
Malayalam, Telugu and Kannada Bibles, and adds the Hebrew Old Testament and Greek New Testament as a
version of their own.

## Why this exists

For centuries, readers of the Bible have followed cross-references: the small notes in the margin
that send you from one passage to another that echoes, quotes or fulfills it. The _Treasury of
Scripture Knowledge_ alone lists hundreds of thousands of them. On paper you can only follow them
one at a time, so the bigger picture stays hidden: how the prophets echo the Law, how the New
Testament quotes the Psalms and Isaiah, how far a single verse reaches.

This project draws all 344,799 of them at once. You can start from a bird's-eye view of the whole
Bible, zoom down to a single verse, and read it in context with every connection one click away.
It aims to be two things: a picture of how deeply the Bible is interconnected, and a practical
companion while reading.

It is free, open source, and built only on openly licensed data (see [Data](#data)).

## What you can do

### Arcs: the whole Bible at once

![Arcs: every verse of the Bible on one line, with its cross-references drawn as
arcs](public/screenshots/arcs.jpg)

- All 31,102 verses sit on one line, from Genesis to Revelation, and every cross-reference is an
  arc colored by the genres it connects.
- Zoom from the whole Bible down to single verses; hover a passage to see how many connections it
  has.
- Search for any reference ("John 3:16", "Ps 23") or click a passage to see where its links land.
- Read it in eight versions — English (Berean Standard Bible, King James Version), Tamil (the Bible
  Society of India's Old Version, and the Indian Revised Version), the Bible Society of India's
  Malayalam, Telugu and Kannada Bibles, and the original Hebrew and Greek — with the interface in
  English or Tamil. The version menu names each language in English and then in itself
  ("Malayalam - മലയാളം"), and each Bible Society text is marked "BSI". The choice is remembered and
  travels in the link you share
  ([`?t=tamov`](https://davidjeyapaul-a.github.io/bible-references/?ref=John.3.16&t=tamov)).

### Focus a passage

![Arcs with John 3:16 focused: its connections highlighted, and a panel with its text and
references](public/screenshots/arcs-verse.jpg)

The details panel shows the passage's text, where its connections go by genre, and every reference
with its text. Each one is a link: follow it to travel there. "Read in context" opens the passage in
Threads.

Under it, an English passage is one click from three translations the app cannot include: the
ESV, the NASB 1995 and the NLT, each opening the same verse or chapter on
[bible.com](https://www.bible.com/) in a new tab (on a phone with the YouVersion app, the link may
open in the app instead). Their text is copyrighted, and the free use their publishers allow stops
far short of a whole Bible, so the app links rather than copies: a link names the passage and
nothing more, on a site the publishers license to show it, and nothing is loaded from bible.com
until one is followed. The ESV, NASB and NLT names are trademarks of their publishers; this
project is not affiliated with them or with YouVersion.

A verse also lists the Hebrew or Greek words behind it — the dictionary form, how it is said and
what it means — and, under each one, every other verse that uses the same word, least common
first. It is a different kind of link from a cross-reference and is kept apart from it: a
cross-reference is somebody's judgement that two passages belong together, while this is the plain
fact that they share a word. Acts 5:14 and Luke 5:6, for instance, share πλῆθος (_plēthos_,
"multitude"), which no cross-reference joins. Words used in more than 100 verses are left out. The
whole verse in Hebrew or Greek is a version of its own, chosen like any other (see [Data](#data)).

### Send a verse to somebody

Every verse offers to be shared: on a pointer the button appears when you reach for the line, and
on a touch screen it sits on the verse you have selected, so a chapter is not thirty invitations
at once.

What it makes is a picture of the verse — the words, the reference in its book's genre color, and
underneath them that verse's own cross-references, drawn as arcs over a baseline standing for the
whole Bible. It is the same link set the Arcs view highlights when you focus a verse, from the
same `collectConnections`, so the card agrees with the screen it came from. The text's name and
licence are on it, which using these translations is conditional on.

The card is drawn in the browser, at 1080×1350, when the sheet opens rather than when Share is
pressed: `navigator.share` has to be called inside the gesture that asked for it, and a canvas
awaited in between spends the user activation. Where the browser will take a file, Share hands
the picture to the system sheet; everywhere else the card can be saved, and the verse copied as
text with its reference and a link.

### Threads: read with the connections in view

![Threads: Psalm 23 with threads from each verse to where its cross-references
land](public/screenshots/threads.jpg)

- Read a chapter while each verse sends threads to where its cross-references land in the whole
  Bible, shown as a bar of all 66 books.
- Switch between what a verse points to, what points to it, or both.
- Tap a verse for its connections and follow them from passage to passage. "Show in Arcs" leads
  back to the big picture.

### On your phone

![Both views on a phone: Arcs with Psalm 23:1 focused, and Threads with John
1](public/screenshots/phone.jpg)

Both views work on phones. On the arcs, touch and hold, then slide, to preview passages (on the book
bar, just slide), and pinch to zoom. The details open in a sheet that you drag up to read and pull
down to close. Every passage has its own link, filters included, e.g.
[`?ref=John.3.16`](https://davidjeyapaul-a.github.io/bible-references/?ref=John.3.16), so you can share
exactly what you are looking at.

### Install it, and read with no connection

Every footer carries a quiet **Install** link — an arrow alone on phones — which opens the steps
for the device you are reading on. The same guide opens at
[`#install`](https://davidjeyapaul-a.github.io/bible-references/#install), so that address can be sent to
someone who asks for "the app". Inside the installed app the link is gone, since the browser tells
the page it is already running as one.

| Device          | How                                                                                                                                  |
| --------------- | ------------------------------------------------------------------------------------------------------------------------------------ |
| iPhone and iPad | Safari's share button, then _Add to Home Screen_. Other iOS browsers offer the same item where they support it (iOS 16.4 and later). |
| Android         | Chrome's menu, then _Install app_.                                                                                                   |
| Chrome, Edge    | The install button at the end of the address bar.                                                                                    |
| Safari on a Mac | _Share → Add to Dock_.                                                                                                               |

Open it once while you are online. The service worker ([`sw/`](sw/)) then keeps the pages, this
version's code and the datasets on the device, so the whole Bible, its 344,799 cross-references and
the text you are reading all work with no connection, and open instantly on the next visit. On an
iPhone or iPad that first visit has to happen inside the installed app: a home-screen app there has
storage of its own, apart from Safari's. On Android and the desktop the two share it, so the visit
that installed the app has already done the work.

## Languages

The app speaks English and Tamil. Tamil has pages of its own, one path segment down
([`/ta/`](https://davidjeyapaul-a.github.io/bible-references/ta/)), and English is at the root. Which language a visit speaks is settled in
this order: the page's own path, then the address (`?lang=ta`), then the reader's last choice,
then what their browser asks for, then English. On a first visit the Bible follows the interface —
a browser asking for Tamil arrives at the Old Version without being asked — and after that the two
are independent, so a Tamil interface can read the KJV, or the other way round. Both are chosen in
one menu.

The path comes first because it is not a preference but a fact: the file served at `/ta/` was
written in Tamil — its title, its description, its `og:` tags and its `lang` — before any script
ran. That is what a crawler reads and what WhatsApp, Facebook and every other link preview reads,
and none of them runs JavaScript. A static host serves one file per path and nothing per query, so
a path is the only thing that can select it. A link naming its language in the query
(`?lang=ta`) keeps working, and opening one quietly rewrites the address bar to `/ta/`, so the link
the reader copies next is the one that previews in Tamil.

The Tamil interface was written for this fork and **wants a Tamil reader's review** before it is
promoted: the gate below proves every slot is filled with Tamil, not that every word is the one a
reader would choose. The book names and abbreviations follow the Old Version (ஆதியாகமம், ஆதி;
யோவான், யோவா), and the cases a reader types are pinned in
[`src/i18n/books/acceptance.ts`](src/i18n/books/acceptance.ts).

Everything the interface says lives in [`src/i18n/`](src/i18n/):

```text
src/i18n/messages/   every word the interface says; en.ts is the source of truth
src/i18n/books/      the 66 book names, their short forms and what a reader may type
src/i18n/genres/     the ten genre names
src/i18n/install/    the install steps, which are rich text and name real browser buttons
```

English is written `as const`, and `Messages` is derived from it, so a locale that misspells a key
or gives a value the wrong shape does not compile. A locale may leave a key out at run time — the
English word is used instead, which is what keeps a catalogue being written from crashing — but
not in a language the app offers: [`completeness.test.ts`](src/i18n/completeness.test.ts) **fails**
on anything missing, blank, or still in English. Messages that take values are small functions
rather than strings with
placeholders: the compiler then checks the arguments, and each language can order its words and
count its plurals its own way (`Intl.PluralRules` is in the platform for the languages that need
three or more forms).

Book names are matched on what was typed, then again with accents folded away, so `genesis`
finds a book spelled with one. Only accents are folded — the combining diacritics — and never a
Tamil vowel sign, which is a letter: `யோவான்` (John) and `யோவேல்` (Joel) differ only in theirs.

**To add a language:** run `npm run locale:new -- es`, which writes every file it needs, then add
it to the shared files the compiler and the test gate name between them. Work until `npm run check` is green — the gate
lists what is left one item at a time, and nothing half-translated ships. Green means every slot
is filled with something real, not that the words are right: what it cannot check, and what a
reviewer who reads the language still has to, is in
[CONTRIBUTING.md](CONTRIBUTING.md#what-the-gate-cannot-check-and-what-a-reviewer-still-has-to).
[CONTRIBUTING.md](CONTRIBUTING.md#translations) walks through it. The Bible text is a
separate job — see [Data](#data) — and neither waits on the other: a language can have an
interface with no Bible of its own, which is the right answer where no translation can be
licensed.

Everything a reader never sees but a crawler does is written per language at build time, from
[`src/i18n/site-copy.ts`](src/i18n/site-copy.ts): the title, the description, `og:locale`, the
structured data's `inLanguage`, the `<noscript>` text, the share picture and its alt text, and a
web manifest of its own, so installing from `/ta/` installs an app that opens in Tamil.
Every language of a page names every other with `hreflang`, reciprocally, and the English one is
also `x-default`.

`sitemap.xml` lists all of them with their alternates, and `robots.txt` is written beside it —
but a `robots.txt` is only read at a **domain's** root, and this site is served from a
sub-path of one. The published file is therefore inert here (it becomes the real thing under
`BASE_PATH=/`), so for the sitemap to be found one of these has to happen outside this
repository: either `Sitemap: https://davidjeyapaul-a.github.io/bible-references/sitemap.xml` is added to the root `robots.txt` of
davidjeyapaul-a.github.io, or the sitemap is submitted directly in Search Console, which needs no `robots.txt` at all. Until then the pages are discovered only by being
linked to.

The `/debug/` page stays in English whatever the reader's language, because it is for whoever is
working on the data, and it is `noindex`.

Tamil still shares the English picture under its own name (`social-preview.ta.jpg`), marked
`placeholder: true` where it is declared. The URL is already the final one, so the real picture can replace it without a single
shared link changing — but a link shared before that happens caches the English card on WhatsApp
and Facebook, so a Tamil one is worth drawing before the site is promoted.

## Data

The app is built on openly licensed datasets only:

| Dataset          | Source                                                                                                                                                       | License                                                                                                                                  |
| ---------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------ | ---------------------------------------------------------------------------------------------------------------------------------------- |
| Bible text       | [Berean Standard Bible](https://berean.bible/) (BSB), the default                                                                                            | [Public domain](https://berean.bible/terms.htm)                                                                                          |
| Bible text       | [King James Version](https://ebible.org/Scriptures/details.php?id=eng-kjv2006) (KJV), the 1769 text, from eBible.org                                         | [Public domain](https://ebible.org/Scriptures/details.php?id=eng-kjv2006) (see the note below)                                           |
| Bible text       | [Tamil Old Version](https://github.com/tfbf/Bible-Tamil-Sathiyavedam-1957) (OV, சத்திய வேதாகமம்), Bible Society of India and Ceylon, 1957, digitised by TFBF | Public domain in India (see the note below); digitisation [MIT](https://github.com/tfbf/Bible-Tamil-Sathiyavedam-1957/blob/main/LICENSE) |
| Bible text       | [Indian Revised Version, Tamil](https://ebible.org/Scriptures/details.php?id=tamirv) (IRV), Bridge Connectivity Solutions, 2017/2019                         | [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/)                                                                          |
| Bible text       | [Malayalam Bible](https://github.com/tfbf/Bible-Malayalam-Sathyavedapusthakam-1910) (BSI, സത്യവേദപുസ്തകം), 1910, digitised by TFBF                           | Public domain (see the note below)                                                                                                       |
| Bible text       | [Telugu Bible](https://github.com/tfbf/Bible-Telugu-1929) (BSI, పరిశుద్ధ గ్రంథము), 1929, digitised by TFBF                                                   | Public domain; digitisation [MIT](https://github.com/tfbf/Bible-Telugu-1929/blob/master/LICENSE)                                         |
| Bible text       | [Kannada Bible](https://github.com/tfbf/Bible-Kannada-1951) (BSI, ಸತ್ಯವೇದವು), Bible Society of India and Ceylon, 1951, digitised by TFBF                     | Public domain in India (see the note below)                                                                                              |
| Bible text       | Hebrew Old Testament: [STEPBible TAHOT](https://STEPBible.github.io/STEPBible-Data), the Leningrad Codex (WLC 4.20) as corrected by Tyndale House            | [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/) (the WLC itself is public domain)                                              |
| Bible text       | Greek New Testament: [Textus Receptus](https://ebible.org/Scriptures/details.php?id=grctr), from eBible.org                                                  | [Public domain](https://ebible.org/Scriptures/details.php?id=grctr)                                                                      |
| Cross-references | [OpenBible.info](https://www.openbible.info/labs/cross-references/), largely from the public-domain _Treasury of Scripture Knowledge_                        | [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/)                                                                                |
| Original words   | [STEPBible](https://github.com/STEPBible/STEPBible-Data) (TAHOT, TAGNT and their lexicons), from Tyndale House, Cambridge                                    | [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/)                                                                                |

A note on the KJV: it is public domain in the United States and most of the world, but in the
United Kingdom letters patent that do not expire reserve the right to **print** it, and to import
printed copies, to the Crown's patentees — Cambridge University Press, Oxford University Press
and Collins. That is a restriction on printing rather than on a web page, and it has no effect
outside the UK. The app says so where the translation is chosen. It is offered alongside the BSB,
never instead of it, and
its text is only downloaded for readers who ask for it.

A note on the Tamil Old Version: this is the Tamil Bible most Protestant readers grew up with,
the Bible Society of India and Ceylon's 1957 edition of the Union Version. The text here is the
Free Bible Foundation's volunteer digitisation, checked against the scanned 1957 printing on
[archive.org](https://archive.org/details/Tamil-Bible-BSI-OV-1957); both say the edition is in the
public domain in India, where a work published under an organisation's name is protected for 60
years after publication. **Outside India that is less certain** — in the United States, where
GitHub Pages serves this site, a 1957 revision may still be protected until about 2052 — and the
Bible Society of India still publishes the text. It is offered here on the digitisers' statement;
whoever deploys this site should be comfortable with that. Its own verse numbers match the KJV's;
the build decodes 13 verses' stray HTML entities, takes the edition's own verse numbers out of 2
verses joined to fit the KJV numbering, and a stray slash out of Genesis 4:1. The digitisation
leaves out the psalm titles.

A note on the Malayalam, Telugu and Kannada Bibles: these are the Bible Society of India's Old
Versions, the Bibles each language's churches read from, in The Free Bible Foundation's volunteer
digitisations — the same source as the Tamil Old Version. There is no Hindi Bible here: the Bible
Society's Hindi text is not openly available, and only its text would do. The Malayalam (1910)
and Telugu (1929) are old enough to be in the public domain everywhere; the Kannada (1951) is, like
the Tamil, public domain in India and less certain elsewhere. The Malayalam and Kannada
digitisations carry no licence file of their own; a faithful transcription of a public-domain text
adds nothing to license, but that too is taken on the digitisers' word.

All three follow the English Revised Version where it leaves out verses the earliest manuscripts
lack, and all three number verses their own way in places. Every difference is listed, one place
at a time, in [`scripts/data/lib/verse-maps.ts`](scripts/data/lib/verse-maps.ts), and was checked
by reading the verses against the KJV and against the other Indian texts: a run of the edition's
verses numbered on from somewhere else (Malayalam's Deuteronomy 13 starts with the KJV's 12:32), a
passage it prints as one verse (kept together, and the other verses say "printed together with"
rather than looking empty), and — in the Telugu and above all the Kannada — numbers and markup the
digitisers typed wrong. A repair to the markup is checked to leave every letter of the text in
place. What the build cannot do is supply words the digitisation never typed: Telugu Hebrews
13:25 and seven Kannada verses (among them Isaiah 53:4) are empty in the source, and the app says
so rather than calling them omitted. The Kannada digitisation also has typing errors inside some
words, which are left as they are. **These three texts want a native reader's look** before the
site is promoted to their readers.

A note on the Indian Revised Version: a modern Tamil translation under CC BY-SA 4.0, so its credit
and licence travel with every copy. It numbers the KJV's 3 John 1:14 as two verses; the build joins
them back, and nothing else is changed.

A note on the Hebrew and Greek: one version, so that every verse of the Bible has its text in the
language it was written in. The Old Testament is reassembled from STEPBible's word-by-word Hebrew,
which already files every word under its KJV verse — Hebrew numbering parts company with the KJV's
in a few hundred verses, and a psalm's title is a verse of its own there; here it opens verse 1, as
in the KJV. The words STEPBible marks as reconstructed from the Septuagint (Genesis 4:8's "let us go
into the field", and 35 verses more) are not in the Hebrew and are left out. The New Testament is
the Textus Receptus, the Greek the KJV was translated from, so every verse the KJV has is there.
STEPBible's own Greek is not used: it follows NA27/NA28, a copyrighted critical edition. Each verse
lays itself out in its own direction (`dir="auto"`): right to left in Hebrew, left to right in
Greek.

A note on what the links mean: they are the _Treasury of Scripture Knowledge_'s cross-references,
which connect passages by shared themes, words, people and events. OpenBible.info readers have
voted on how helpful each link is; the votes rank the links, they don't prove them right or wrong.
By default the site shows the links with at least 4 votes, the best supported 44% (153,419). That
hides the links readers voted down (0.4%) and the loosest ones; the Filters menu shows more, down to
every link.

The smaller files are committed to [`data/raw/`](data/raw/) exactly as downloaded;
[`data/sources.json`](data/sources.json) pins every source by SHA-256, and anything not committed
(the larger archives — the eBible texts, the four Indian Bible Society texts and the STEPBible data) is
downloaded by the build and checked against its pin, so a dataset is never built from a file nobody vouched for. `npm run dev` and `npm run build` turn them into the
app's
datasets in `public/data/` (generated, git-ignored), validated against the canonical KJV
versification (31,102 verses).

The GitHub-hosted sources (STEPBible and the four TFBF digitisations) are pinned to one commit, so their
URLs name fixed content and an upstream correction cannot break a build. To adopt a newer upstream
version (OpenBible.info updates its vote counts from time to time; for a GitHub source, change the
commit in its URL first):

```sh
npm run data:fetch -- --update   # download and re-pin the new version
npm run data:build               # rebuild, then review the numbers on /debug/
```

Then commit `data/raw/` and `data/sources.json`.

## Development

Requirements: [Node.js](https://nodejs.org/) 24 or newer (see `.nvmrc`).

```sh
npm install
npm run dev
```

Then open <http://localhost:5173/> for the app, or <http://localhost:5173/debug/> for an internal
page that shows the datasets behind it.

| Script                  | Purpose                                                         |
| ----------------------- | --------------------------------------------------------------- |
| `npm run dev`           | Build the datasets and start the Vite dev server                |
| `npm run build`         | Build the datasets, type-check, and build the site into `dist/` |
| `npm run preview`       | Serve the built site locally, at its deployed path (see below)  |
| `npm run data`          | Verify the raw files, or fetch missing ones, and build datasets |
| `npm run check`         | The gate: type check, lint, format check, unit tests + coverage |
| `npm run test`          | Run the unit tests                                              |
| `npm run test:watch`    | Run the unit tests in watch mode                                |
| `npm run test:coverage` | Run the unit tests and check the coverage thresholds            |
| `npm run test:e2e`      | Run the end-to-end tests against the built site                 |
| `npm run format`        | Format all files with Prettier                                  |

### Project structure

```text
data/                    Upstream data (raw/, committed) and its pins (sources.json)
scripts/data/            Data pipeline: fetch and build CLIs, one importer per source
index.html, threads/     Page entries of the app (the same app, one per view)
debug/                   Page entry of the internal data page
vite/                    Build plugins: page metadata, first frame, offline cache
sw/                      The service worker that caches the site for offline use
public/                  Icons, the social preview image and README screenshots
src/core/                Framework-free domain code shared by the app and the pipeline
  bible/                 Books, genres, versification, verse references, passages
  datasets/              Dataset IDs, file formats and their runtime validation
src/translations/        Translation plugins: manifests, registry, loading, text search
src/words/               Original-language words: manifest, registry, per-verse index
src/cross-references/    Cross-reference plugins: manifests, registry, bidirectional index
src/app/                 The app: its views, the URL state and the view switch
src/visualizations/      One folder per visualization (Arcs, Threads), plus shared blocks
src/features/debug/      The /debug/ page
src/shared/              Reusable UI (footer, icons, tables), styles, formatting and loading
tests/                   Repository-level tests, and tests/e2e/ the end-to-end suite
```

Visualizations never import each other; `src/app/views.ts` lists them, and the app connects them.

### Tests

Two suites, and a pull request has to pass both.

```sh
npm run check      # types, lint, formatting, unit tests, coverage thresholds
npm run test:e2e   # the flows, in a real browser against the built site
```

**Unit tests** (`*.test.ts` beside the code, Vitest with happy-dom) cover the domain code, the
data pipeline, the build plugins and the components. They are the gate on coverage: `npm run
check` fails below **98% of statements, lines and functions** (`test.coverage.thresholds` in
`vite.config.ts`). Branches are held at 88% instead, because `noUncheckedIndexedAccess` makes
TypeScript demand a fallback on every array read and most of those cannot happen.

Three kinds of file are left out of that measurement, each for a reason, and all three are
covered by the end-to-end suite instead:

- **Entry points** (`src/app/main.tsx`, `scripts/data/build.ts`, …), which run on import, so
  importing them is running them.
- **GPU drawing** (shaders, the WebGL scenes, the canvas painters): a fake DOM cannot give them a
  context, and a mock of one would only test the mock.
- **Touch choreography and the views that host a canvas** (`use-bottom-sheet.ts`,
  `ArcsExplorer.tsx`, …): a fake DOM can be made to report any pointer path and any transform.

**End-to-end tests** (`tests/e2e/`, Playwright against `npm run preview`) cover what only a real
browser can answer: that a reader can read a chapter, open a verse, follow a cross-reference, see
the Hebrew and Greek, filter and switch translation; that the layout holds from 320px to 1920px;
and that the offline cache stores the app, serves it with the network gone, and — the one failure
that could strand an audience on a stale version — **replaces itself when a new release ships**.
They run in three projects: `desktop`, `phone` (Pixel 7), and `offline`, which runs last on its
own because it rewrites the built worker to stand in for a new release.

**The gallery** (`npm run test:visual`) photographs every major screen at desktop and phone size
into `tests/e2e/visual.spec.ts-snapshots/` — open that folder to see what the app looks like. It
is deliberately outside CI and outside `npm run test:e2e`, because a pixel baseline belongs to the
machine that drew it; `tests/e2e/README.md` explains how to regenerate them.

To run any of them locally you need the browser once: `npx playwright install --with-deps chromium`.

### Deployment

The site is static. The CI workflow ([`.github/workflows/ci.yml`](.github/workflows/ci.yml))
publishes every push to `main` with GitHub Pages, once all checks pass, at
[davidjeyapaul-a.github.io/bible-references](https://davidjeyapaul-a.github.io/bible-references/), so production builds use the base path
`/bible-references/`, and `npm run preview` serves the build at
<http://localhost:4173/bible-references/>. One-time setup: in the repository's **Settings →
Pages**, set **Source** to **GitHub Actions**. Besides the pages, the build writes:

- the page metadata: canonical URLs, Open Graph and Twitter cards, and structured data;
- `sitemap.xml`;
- a web app manifest and a service worker (from [`sw/`](sw/)). The worker is scoped to the site's
  path, so it never touches the rest of the domain.

Each release caches under a name of its own, a hash of the files it was built from. A new worker
installs beside the running one, takes over, and deletes the previous release's cache; pages are
fetched from the network first, so an online reader always has the newest one. Every visit asks
for the newest worker ([`src/app/register-offline-cache.ts`](src/app/register-offline-cache.ts))
rather than leaving that to the browser's own check, which it may put off for a day.

If the offline cache ever has to be withdrawn, replace the body of
[`sw/service-worker.ts`](sw/service-worker.ts) with a worker that removes itself, keeping the
`declare const self` line at the top, and deploy that:

```ts
self.addEventListener('install', () => void self.skipWaiting());
self.addEventListener('activate', (event) => {
  event.waitUntil(
    (async () => {
      for (const name of await caches.keys()) {
        if (name.startsWith('bible-cross-references')) {
          await caches.delete(name);
        }
      }
      await self.registration.unregister();
    })(),
  );
});
```

One visit then unregisters the worker and deletes every cache it made, and the site goes on as an
ordinary one. Taking `sw.js` off the server does not do this: the registration survives a 404.

The site sends nothing to any analytics service. To build for another location, set the path and
the origin:

```sh
BASE_PATH=/ SITE_ORIGIN=https://example.org npm run build
```

## License

The code is released under the [MIT License](LICENSE), as the original project's is. The data keeps its own licenses (see
[Data](#data)):

> Cross-reference data: OpenBible.info (CC BY 4.0), largely from the public-domain Treasury of
> Scripture Knowledge. Modified: re-indexed to KJV verse numbering.
> Scripture text: Berean Standard Bible (BSB), dedicated to the public domain.
> Scripture text: King James Version (Authorized Version), the 1769 text, public domain in the
> United States and most of the world; in the United Kingdom, letters patent reserve the right to
> print it to the Crown's patentees — Cambridge University Press, Oxford University Press and
> Collins.
>
> Scripture text: சத்திய வேதாகமம் — the Tamil Bible Old Version (OV), published by the Bible Society
> of India and Ceylon in 1957; public domain in India. Digitised by The Free Bible Foundation
> (TFBF), © 2019, MIT licence, <https://github.com/tfbf/Bible-Tamil-Sathiyavedam-1957>. Modified:
> HTML entities decoded in 13 verses, the edition's own verse numbers taken out of 2, a stray
> character out of Genesis 4:1, and spacing tidied.
> Scripture text: Indian Revised Version (IRV) Tamil, © 2017, 2019 Bridge Connectivity Solutions
> Pvt. Ltd., <https://ebible.org/Scriptures/details.php?id=tamirv>, licensed under CC BY-SA 4.0.
> Modified: 3 John 1:15 joined to 1:14, as the KJV numbers it.
> Scripture text: സത്യവേദപുസ്തകം — the Malayalam Bible (Sathyavedapusthakam), 1910 edition,
> published by the British and Foreign Bible Society and today by the Bible Society of India;
> public domain. Digitised by The Free Bible Foundation (TFBF),
> <https://github.com/tfbf/Bible-Malayalam-Sathyavedapusthakam-1910>. Modified: set in KJV verse
> numbering, with passages printed as one verse kept together.
> Scripture text: పరిశుద్ధ గ్రంథము — the Telugu Bible (Old Version), 1929 edition; public domain.
> Digitised by TFBF, © 2019, MIT licence, <https://github.com/tfbf/Bible-Telugu-1929>. Modified: set
> in KJV verse numbering, and footnote numbers without their notes taken out.
> Scripture text: ಸತ್ಯವೇದವು — the Kannada Bible (Old Version), Bible Society of India and Ceylon,
> 1951; public domain in India. Digitised by TFBF, <https://github.com/tfbf/Bible-Kannada-1951>.
> Modified: mistyped verse numbers and markup read as the edition prints them, set in KJV verse
> numbering, the anusvara typed as a zero read as the anusvara, stray brackets and headings taken out.
> Scripture text: Hebrew Old Testament from the Leningrad Codex (WLC 4.20, public domain), as
> corrected by Tyndale House and published by STEP Bible (CC BY 4.0),
> <https://STEPBible.github.io/STEPBible-Data>. Modified: reassembled into KJV verse numbering, with
> psalm titles opening verse 1, and words reconstructed from the Septuagint left out.
> Scripture text: Greek New Testament, Textus Receptus (public domain),
> <https://ebible.org/Scriptures/details.php?id=grctr>.
> Original-language words: STEP Bible (CC BY 4.0), based on work at Tyndale House, Cambridge,
> <https://STEPBible.github.io/STEPBible-Data>. Modified: reduced to the dictionary forms used in each verse, keyed to KJV verse numbering,
> with psalm superscriptions left out.

UI icons are from [Lucide](https://lucide.dev/) (ISC License), plus the touch-gesture icons from
[Material Design Icons](https://fonts.google.com/icons) (Apache License 2.0), via
[react-icons](https://react-icons.github.io/react-icons/) (MIT). The views are original designs:
Arcs is inspired by Chris Harrison and Christoph Römhild's
[Bible Cross-References](https://www.chrisharrison.net/index.php/Visualizations/BibleViz), and the
genre colors by Drawing with Data's [Bible Fascinator](https://designs.drawingwithdata.com/fascinator).
