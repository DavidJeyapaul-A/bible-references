# Raw data

Unmodified copies of the upstream files the app is built from. The small ones are committed so
that the site can be rebuilt even if an upstream URL disappears; the eBible archives are not,
because 4–5 MB apiece is more than a repository should carry for one translation, so
`npm run data:build` downloads them on demand instead. Either way `../sources.json` pins the file
by SHA-256 and the build
refuses anything that does not match it, before turning them into the datasets in `public/data/`.

| File                                                        | Source                                                                                                                                                                                  | License                                                         |
| ----------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | --------------------------------------------------------------- |
| `bsb.txt`                                                   | [Berean Standard Bible](https://berean.bible/), from <https://bereanbible.com/bsb.txt>, retrieved 2026-09-25                                                                            | Public domain ("dedicated to the public domain", per the file)  |
| `openbible-cross-references.zip`                            | [OpenBible.info cross-references](https://www.openbible.info/labs/cross-references/), from <https://a.openbible.info/data/cross-references.zip>, snapshot 2026-09-21                    | [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/)       |
| `eng-kjv2006_vpl.zip` (not committed; fetched by the build) | [King James Version](https://ebible.org/Scriptures/details.php?id=eng-kjv2006), from <https://ebible.org/Scriptures/eng-kjv2006_vpl.zip>, retrieved 2026-10-17                          | Public domain (in the United Kingdom: Crown copyright)          |
| `tam2017_vpl.zip` (not committed; fetched by the build)     | [Indian Revised Version, Tamil](https://ebible.org/Scriptures/details.php?id=tamirv), from <https://ebible.org/Scriptures/tam2017_vpl.zip>, retrieved 2026-12-15                        | [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/) |
| `tamov-*.usfm` (not committed; fetched by the build)        | [Tamil Old Version](https://github.com/tfbf/Bible-Tamil-Sathiyavedam-1957) (BSI 1957), digitised by TFBF, one USFM file per book, pinned at commit `23abdb4`, retrieved 2026-12-16      | Public domain in India; digitisation MIT                        |
| `malov-*.usfm` (not committed; fetched by the build)        | [Malayalam Bible](https://github.com/tfbf/Bible-Malayalam-Sathyavedapusthakam-1910) (Sathyavedapusthakam, 1910), modern-script branch, pinned at commit `0b5e645`, retrieved 2026-12-16 | Public domain                                                   |
| `telov-*.usfm` (not committed; fetched by the build)        | [Telugu Bible](https://github.com/tfbf/Bible-Telugu-1929) (1929), digitised by TFBF, pinned at commit `8d9f754`, retrieved 2026-12-16                                                   | Public domain; digitisation MIT                                 |
| `kanov-*.usfm` (not committed; fetched by the build)        | [Kannada Bible](https://github.com/tfbf/Bible-Kannada-1951) (BSI 1951), digitised by TFBF, pinned at commit `363df9a`, retrieved 2026-12-16                                             | Public domain in India                                          |
| `grctr_vpl.zip` (not committed; fetched by the build)       | [Greek New Testament, Textus Receptus](https://ebible.org/Scriptures/details.php?id=grctr), from <https://ebible.org/Scriptures/grctr_vpl.zip>, retrieved 2026-12-16                    | Public domain                                                   |
| `stepbible-*.txt` (not committed; fetched by the build)     | [STEPBible](https://github.com/STEPBible/STEPBible-Data) tagged Hebrew (TAHOT) and Greek (TAGNT) with the TBESH and TBESG lexicons, pinned at commit `5de0a47`, retrieved 2026-12-16    | [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/)       |

Attribution for the scripture texts: _Berean Standard Bible (BSB), dedicated to the public
domain._ and _King James Version (Authorized Version), the 1769 text; public domain in the United
States and most of the world, Crown copyright in the United Kingdom._

The King James text is changed in one way of its own: the pilcrows that mark a paragraph in
eBible's edition are removed, in **2,970 verses across 42 books**. They are a typographic mark
rather than wording, and the app sets paragraphs itself. The text is public domain, so this
carries no licence condition; it is recorded here because the repository should say what its
build does to every text it ships.

The square brackets the KJV translators put around words they supplied are **kept**. They are not
typography: in the source they are an explicit `\added` element, the convention printed Bibles set
in italics, and they mark the difference between what the Greek and Hebrew say and what English
needed added to read. They cover 14,241 verses, and removing them would present a translator's own
additions as original text.

Attribution for the Tamil Old Version: _சத்திய வேதாகமம் — the Tamil Bible Old Version (OV), published
by the Bible Society of India and Ceylon in 1957; public domain in India. Digitised by The Free
Bible Foundation (TFBF), © 2019, MIT licence
(<https://github.com/tfbf/Bible-Tamil-Sathiyavedam-1957>)._ The sixty-six USFM files are pinned at
one commit of the digitisers' repository, so the URL itself names fixed content. Modified: HTML
entities the digitisation left in **13 verses** (`&quot;` in the Psalms, one `&#39;` in
2 Chronicles 30:15) are decoded; the edition's own verse numbers are taken out of **2 verses**
(1 Samuel 20:42 and Psalm 127:5), where the digitisers joined two of the edition's verses to fit
the KJV numbering; a stray slash is taken out of Genesis 4:1 (listed in
`scripts/data/lib/source-defects.ts`); the subscription to Habakkuk 3 is kept with 3:19, as the KJV
has it; and doubled or trailing spaces are tidied in 821 verses. No word is altered. The
digitisation does not include the psalm titles. See the README's note on the licence: the edition is
stated to be public domain in India, and its status elsewhere is less certain.

Attribution for the Malayalam, Telugu and Kannada Bibles: the credits in
`src/translations/registry.ts`, which every dataset carries. Each is one USFM file per book, pinned
at one commit of the digitisers' repository. Modified, and listed one place at a time in
`scripts/data/lib/verse-maps.ts` (with the Kannada's stray brackets in `source-defects.ts`): verse
numbering set to the KJV's, passages printed as one verse kept together under their first verse,
verse numbers and markup the digitisers typed wrong read as the edition prints them, section
headings and footnotes left out; in the Telugu, footnote numbers without their notes taken out; in
the Malayalam, a bracket around a doubtful passage repeated on each of its verses; in the Kannada,
the anusvara typed as a zero read as the anusvara. A repair to the markup is refused unless every
letter of the text survives it. No word is altered, and no missing word is supplied: Telugu Hebrews
13:25 and seven Kannada verses are empty in the digitisations and are marked as such.

Attribution for the Indian Revised Version: _Indian Revised Version (IRV) Tamil, © 2017, 2019
Bridge Connectivity Solutions Pvt. Ltd. (<https://ebible.org/Scriptures/details.php?id=tamirv>),
licensed under CC BY-SA 4.0._ Modified: 3 John 1:15, which the edition numbers as a verse of its
own, is joined to 1:14 as the KJV numbers it (listed in `scripts/data/lib/joined-verses.ts`). No
other verse differs from the source.

Attribution for the Greek New Testament: _Textus Receptus, public domain
(<https://ebible.org/Scriptures/details.php?id=grctr>)._ Unmodified: it is numbered the KJV way
already, every verse is present, and nothing in it needs tidying.

The Hebrew Old Testament is not a file of its own here: it is reassembled from STEPBible's TAHOT
(below), the Leningrad Codex word by word as corrected by Tyndale House, which files each word
under its KJV verse. Words joined by `/` and `\` are rejoined, each psalm's title (verse 0 there)
opens verse 1, and the words TAHOT marks as reconstructed from the Septuagint (type `X`) are left
out, in 36 verses.

Attribution for the original-language words: _STEP Bible (<https://www.STEPBible.org>), based on
work at Tyndale House, Cambridge, licensed under CC BY 4.0
(<https://creativecommons.org/licenses/by/4.0/>), <https://STEPBible.github.io/STEPBible-Data>._
Modified: reduced to the dictionary form of each word used in each verse, keyed to KJV verse
numbering, with psalm superscriptions (which that numbering has no slot for) left out. The eight
files are pinned at one commit of STEPBible's repository (`5de0a47`, 2 November 2026), whose licence
summary asks for that link and for the data to be credited to Tyndale House and STEPBible.org. The
96 MB of tagged text is not committed here; `npm run data:build` fetches it against the pins in
`../sources.json`.

Attribution for the cross-references: _Cross-reference data: OpenBible.info
(<https://www.openbible.info/labs/cross-references/>), licensed under CC BY 4.0
(<https://creativecommons.org/licenses/by/4.0/>)._ The files here are unmodified; the datasets built
from them are re-indexed to KJV verse numbering.

The MIT license of this repository's code does not apply to these files.
