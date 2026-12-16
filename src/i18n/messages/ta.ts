import type { Emphasized, Messages } from './types.ts';

/**
 * The interface in Tamil.
 *
 * The words are the ones a Tamil Protestant reader meets in the Old Version and in church:
 * வசனம் for a verse, அதிகாரம் for a chapter, பழைய / புதிய ஏற்பாடு for the testaments. A
 * cross-reference is a குறுக்குக் குறிப்பு, the term Tamil study Bibles print in their margins.
 *
 * Tamil puts the case ending on the noun, so a name slotted into a sentence is followed by a
 * hyphenated ending where English would put a preposition before it (`${reference}-ஐ`), which
 * reads naturally whatever the name ends in. Numbers take the plural noun except for one.
 */
export const ta: Messages = {
  'app.name': 'வேதாகமக் குறுக்குக் குறிப்புகள்',
  'app.name.short': 'குறுக்குக் குறிப்புகள்',

  'view.arcs': 'வளைவுகள்',
  'view.arcs.short': 'வளைவுகள்',
  'view.arcs.open': 'வளைவுகளில் காட்டு',
  'view.threads': 'இழைகள்',
  'view.threads.short': 'இழைகள்',
  'view.threads.open': 'சூழலில் வாசி',
  'view.switch': 'காட்சிகள்',

  'search.label': 'வேதாகமக் குறிப்புக்குச் செல்',
  'search.placeholder': 'செல்…  யோவான் 3:16, சங் 23',

  'reference.unreadable': '“யோவான் 3:16” அல்லது “சங் 23” போன்ற ஒரு குறிப்பை உள்ளிடுங்கள்.',
  'reference.unknownBook': (query) => `“${query}” என்ற புத்தகம் இல்லை.`,
  'reference.ambiguous': (query, candidates) => `“${query}” என்பது ${candidates} ஆக இருக்கலாம்.`,
  'reference.or': ' அல்லது ',
  'reference.chapters': (book, count, plural) =>
    plural === 1
      ? `${book} புத்தகத்தில் ${count} அதிகாரம் உள்ளது.`
      : `${book} புத்தகத்தில் ${count} அதிகாரங்கள் உள்ளன.`,
  'reference.verses': (reference, chapter, count, plural) =>
    plural === 1
      ? `${reference} ${chapter}-ஆம் அதிகாரத்தில் ${count} வசனம் உள்ளது.`
      : `${reference} ${chapter}-ஆம் அதிகாரத்தில் ${count} வசனங்கள் உள்ளன.`,

  'menu.filtersChanged': 'வடிப்பான்கள் (மாற்றப்பட்டன)',
  'menu.filters': 'வடிப்பான்கள்',
  'menu.filters.votes': 'சமூக வாக்குகள்',
  'menu.filters.votes.all': 'அனைத்தும்',
  'menu.filters.votes.atLeast': (votes) => `≥ ${String(votes)}`,
  'menu.filters.note': (shown, total, threshold, hidden) =>
    `ஓர் இணைப்பு எவ்வளவு பயனுள்ளது என்று OpenBible.info வாசகர்கள் கருதினார்கள் என்பதையே ` +
    `வாக்குகள் காட்டுகின்றன; அது சரியா தவறா என்பதை அவை நிரூபிப்பதில்லை. ${total} ` +
    `இணைப்புகளில் ${shown} காட்டப்படுகின்றன (${threshold}${hidden}).`,
  'menu.filters.hiddenGenres': (count) =>
    count === 1 ? ', 1 வகை மறைக்கப்பட்டுள்ளது' : `, ${String(count)} வகைகள் மறைக்கப்பட்டுள்ளன`,
  'filter.allLinks': 'அனைத்து இணைப்புகளும்',
  'filter.noDownvoted': 'எதிராக வாக்களிக்கப்பட்ட இணைப்புகள் மறைக்கப்பட்டுள்ளன',
  'filter.atLeastVotes': (votes, plural) =>
    plural === 1 ? `≥ ${votes} வாக்கு` : `≥ ${votes} வாக்குகள்`,
  'menu.filters.tip': 'குறிப்பு: ஒரு வகையை மறைக்கவோ காட்டவோ விளக்கக் குறிப்பில் அதைத் தொடுங்கள்.',
  'menu.filters.reset': 'வடிப்பான்களை மீட்டமை',

  'attribution.bsb': 'வேதாகம உரை: Berean Standard Bible (BSB), பொது உடைமைக்கு அர்ப்பணிக்கப்பட்டது.',
  'attribution.kjv':
    'வேதாகம உரை: King James Version (Authorized Version), 1769 உரை. அமெரிக்காவிலும் ' +
    'உலகின் பெரும்பாலான நாடுகளிலும் பொது உடைமை; ஐக்கிய இராச்சியத்தில், அதை அச்சிடும் ' +
    'உரிமை அரச காப்புரிமைப் பத்திரங்களால் Cambridge University Press, Oxford University ' +
    'Press, Collins ஆகியவற்றுக்கு ஒதுக்கப்பட்டுள்ளது.',
  'attribution.tamirv':
    'வேதாகம உரை: இண்டியன் ரிவைஸ்டு வெர்ஸன் — Indian Revised Version (IRV) தமிழ், ' +
    '© 2017, 2019 Bridge Connectivity Solutions Pvt. Ltd., ' +
    'https://ebible.org/Scriptures/details.php?id=tamirv, CC BY-SA 4.0 உரிமத்தின் கீழ். ' +
    'மாற்றம்: KJV எண்ணிடுவது போல 3 யோவான் 1:15, 1:14 உடன் இணைக்கப்பட்டது; எந்தச் ' +
    'சொல்லும் மாற்றப்படவில்லை.',
  'attribution.tamov':
    'வேதாகம உரை: சத்திய வேதாகமம் — தமிழ் வேதாகமம் பழைய மொழிபெயர்ப்பு (OV), 1957-இல் ' +
    'இந்திய இலங்கை வேதாகமச் சங்கத்தால் வெளியிடப்பட்டது; இந்தியாவில் பொது உடைமை. The ' +
    'Free Bible Foundation (TFBF) இலக்கமயமாக்கியது, © 2019, MIT உரிமம், ' +
    'https://github.com/tfbf/Bible-Tamil-Sathiyavedam-1957. மாற்றங்கள்: 13 வசனங்களில் HTML ' +
    'குறியீடுகள் மாற்றப்பட்டன, 2 வசனங்களிலிருந்து பதிப்பின் சொந்த வசன எண்கள் நீக்கப்பட்டன, ' +
    'ஆதியாகமம் 4:1-இலிருந்து ஒரு தவறான எழுத்து நீக்கப்பட்டது, இடைவெளிகள் சீரமைக்கப்பட்டன; ' +
    'எந்தச் சொல்லும் மாற்றப்படவில்லை. இந்த இலக்கமயமாக்கலில் சங்கீதத் தலைப்புகள் இல்லை.',
  'attribution.malov':
    'வேதாகம உரை: സത്യവേദപുസ്തകം — மலையாள வேதாகமம் (சத்தியவேதபுஸ்தகம்), 1910 பதிப்பு; ' +
    'பிரிட்டிஷ் மற்றும் அயல்நாட்டு வேதாகமச் சங்கம் வெளியிட்டது, இன்று இந்திய வேதாகமச் சங்கம் ' +
    'வெளியிடுகிறது; பொது உடைமை. The Free Bible Foundation (TFBF) தன்னார்வலர்கள் நவீன எழுத்தில் ' +
    'இலக்கமயமாக்கியது, https://github.com/tfbf/Bible-Malayalam-Sathyavedapusthakam-1910. ' +
    'மாற்றம்: பதிப்பு வேறுவிதமாக எண்ணிடும் இடங்களில் KJV வசன எண்ணிடலில் அமைக்கப்பட்டது; ஒரே ' +
    'வசனமாக அச்சிடப்பட்ட பகுதிகள் சேர்த்தே வைக்கப்பட்டன; ஐயத்துக்குரிய பகுதியைச் சுற்றிய ' +
    'அடைப்புக்குறிகள் அதன் ஒவ்வொரு வசனத்திலும் இடப்பட்டன; எந்தச் சொல்லும் மாற்றப்படவில்லை.',
  'attribution.telov':
    'வேதாகம உரை: పరిశుద్ధ గ్రంథము — தெலுங்கு வேதாகமம் (பழைய மொழிபெயர்ப்பு), 1929 பதிப்பு; ' +
    'இன்று இந்திய வேதாகமச் சங்கம் வெளியிடுகிறது; பொது உடைமை. The Free Bible Foundation (TFBF) ' +
    'இலக்கமயமாக்கியது, © 2019, MIT உரிமம், https://github.com/tfbf/Bible-Telugu-1929. ' +
    'மாற்றம்: பதிப்போ இலக்கமயமாக்கலோ வேறுவிதமாக எண்ணிடும் இடங்களில் KJV வசன எண்ணிடலில் ' +
    'அமைக்கப்பட்டது; ஒரே வசனமாக அச்சிடப்பட்ட பகுதிகள் சேர்த்தே வைக்கப்பட்டன; குறிப்புகள் ' +
    'இல்லாத அடிக்குறிப்பு எண்கள் நீக்கப்பட்டன; எந்தச் சொல்லும் மாற்றப்படவில்லை. எபிரெயர் 13:25 ' +
    'இலக்கமயமாக்கலில் இல்லை.',
  'attribution.kanov':
    'வேதாகம உரை: ಸತ್ಯವೇದವು — கன்னட வேதாகமம் (பழைய மொழிபெயர்ப்பு), 1951-இல் இந்திய இலங்கை ' +
    'வேதாகமச் சங்கத்தால் வெளியிடப்பட்டது; இந்தியாவில் பொது உடைமை. The Free Bible Foundation ' +
    '(TFBF) இலக்கமயமாக்கியது, https://github.com/tfbf/Bible-Kannada-1951. மாற்றங்கள்: ' +
    'இலக்கமயமாக்கலில் தவறாக உள்ள வசன எண்களும் குறியீடுகளும் அச்சுப் பதிப்பின்படி படிக்கப்பட்டு, ' +
    'KJV வசன எண்ணிடலில் அமைக்கப்பட்டன; ஒரே வசனமாக அச்சிடப்பட்ட பகுதிகள் சேர்த்தே ' +
    'வைக்கப்பட்டன; பூஜ்யமாகத் தட்டச்சு செய்யப்பட்ட அனுஸ்வாரம் அனுஸ்வாரமாகப் படிக்கப்பட்டது; ' +
    'தனித்த அடைப்புக்குறிகள் நீக்கப்பட்டன; பகுதித் தலைப்புகளும், அவற்றோடு தலைப்புகளாகக் ' +
    'குறிக்கப்பட்ட சங்கீதத் தலைப்புகளும் விடப்பட்டன; எந்தச் சொல்லும் மாற்றப்படவில்லை. ஏழு ' +
    'வசனங்கள் இலக்கமயமாக்கலில் இல்லை; சில சொற்களில் அதன் தட்டச்சுப் பிழைகள் உள்ளன.',
  'attribution.orig':
    'வேதாகம உரை: עברית · Ἑλληνικά. பழைய ஏற்பாடு: லெனின்கிராட் கையெழுத்துப் பிரதியின் ' +
    'எபிரெய உரை (Westminster Leningrad Codex 4.20, பொது உடைமை), டின்டேல் ஹவுஸ் திருத்தி STEP ' +
    'Bible வெளியிட்டது (CC BY 4.0), https://STEPBible.github.io/STEPBible-Data. புதிய ' +
    'ஏற்பாடு: கிரேக்க Textus Receptus (பொது உடைமை), ' +
    'https://ebible.org/Scriptures/details.php?id=grctr. மாற்றங்கள்: STEP Bible-இன் ' +
    'சொல்வாரியான உரையிலிருந்து எபிரெயம் KJV வசன எண்ணிடலில் மீண்டும் தொகுக்கப்பட்டது; ஒவ்வொரு ' +
    'சங்கீதத்தின் தலைப்பும் அதன் முதல் வசனத்தைத் தொடங்குகிறது; செப்துவஜின்டிலிருந்து ' +
    'மீட்டமைக்கப்பட்டவை என STEP Bible குறிக்கும் சொற்கள் விடப்பட்டுள்ளன.',
  'license.publicDomain': 'பொது உடைமை',
  'menu.translation': 'மொழிபெயர்ப்பு',
  'menu.translation.failed': (name) => `${name} ஏற்றப்படவில்லை.`,
  'menu.translation.error': (message) =>
    `${message} உங்கள் இணைய இணைப்பைச் சரிபார்த்து மீண்டும் முயலுங்கள்.`,
  'menu.language': 'மொழி',

  'genres.label': 'வகைகள்',
  'genres.labelChanged': 'வகைகள் (மாற்றப்பட்டன)',
  'genres.show': 'வகைகளைக் காட்டு',
  'genres.hide': 'வகைகளை மறை',
  'genres.hideOne': (name) => `${name}: மறை`,
  'genres.showOne': (name) => `${name}: காட்டு`,
  'testament.OT': 'பழைய ஏற்பாடு',
  'testament.NT': 'புதிய ஏற்பாடு',

  'stats.label': 'சுருக்கம்',
  'stats.verses': (count, plural): Emphasized => [
    { strong: count },
    plural === 1 ? ' வசனம்' : ' வசனங்கள்',
  ],
  // The verb agrees with the count as the noun does: காட்டப்படுகிறது for one, -கின்றன for more.
  'stats.links': (shown, total, plural): Emphasized => {
    const shownVerb = plural === 1 ? ' காட்டப்படுகிறது' : ' காட்டப்படுகின்றன';
    return total === null
      ? [{ strong: shown }, plural === 1 ? ' இணைப்பு' : ' இணைப்புகள்', shownVerb]
      : [`${total} இணைப்புகளில் `, { strong: shown }, shownVerb];
  },
  'stats.connected': (share): Emphasized => [
    'வசனங்களில் ',
    { strong: share },
    ' இணைக்கப்பட்டுள்ளன',
  ],
  'stats.crossTestament': (count, plural): Emphasized => [
    'இரு ஏற்பாடுகளுக்கும் இடையே ',
    { strong: count },
    plural === 1 ? ' இணைப்பு' : ' இணைப்புகள்',
  ],
  'hint.zoom': 'பெரிதாக்க',
  'hint.pan': 'நகர்த்த',
  'hint.focus': 'தேர்ந்தெடுக்க',
  'hint.hold': 'முன்னோட்டத்துக்கு அழுத்திப் பிடி',

  'panel.details': 'விவரங்கள்',
  'panel.expand': 'விவரங்களை விரி',
  'panel.collapse': 'விவரங்களைச் சுருக்கு',
  'panel.close': 'மூடு',
  'panel.previousVerse': 'முந்தைய வசனம்',
  'panel.nextVerse': 'அடுத்த வசனம்',
  'panel.previousChapter': 'முந்தைய அதிகாரம்',
  'panel.nextChapter': 'அடுத்த அதிகாரம்',
  'panel.copy': (reference) => `${reference}-ஐ இணைப்புடன் நகலெடு`,
  'panel.copy.title': 'இணைப்புடன் நகலெடு',
  'panel.copied': (reference) => `${reference} நகலெடுக்கப்பட்டது`,
  'panel.readElsewhere': (site) => `${site}-இல் வாசிக்க`,
  'panel.readElsewhere.link': (reference, name, abbreviation, site) =>
    `${abbreviation}: ${reference}-ஐ ${site}-இல் ${name} மொழிபெயர்ப்பில், புதிய தாவலில் வாசிக்க`,
  'panel.omitted': (abbreviation) => `${abbreviation}-இல் விடப்பட்டுள்ளது.`,
  'panel.moreVerses': (count, plural) =>
    plural === 1 ? `+ இன்னும் ${count} வசனம்` : `+ இன்னும் ${count} வசனங்கள்`,
  'panel.showAll': (count) => `அனைத்து ${count}-ஐயும் காட்டு`,

  'note.toRange': (range) => `${range} வரை`,
  'note.fromVerse': (verse) => `வ. ${verse}-இலிருந்து`,
  'note.toVerse': (verse) => `வ. ${verse}-க்கு`,

  'panel.connectsTo': 'இணைகிறது',
  'panel.connectsTo.note': (count) => (count === 1 ? '1 வகை' : `${String(count)} வகைகள்`),
  'panel.references': 'குறிப்புகள்',
  'panel.references.note': 'இந்தப் பகுதி சுட்டும் இடங்கள்',
  'panel.referencedBy': 'இதைச் சுட்டுபவை',
  'panel.referencedBy.note': 'இங்கே சுட்டும் பகுதிகள்',
  'panel.verses': 'வசனங்கள்',
  'panel.verses.note': 'தேர்ந்தெடுக்க ஒன்றைத் தொடுங்கள்',
  'panel.none': 'எதுவுமில்லை',
  'panel.items': (plural) => (plural === 1 ? 'உருப்படி' : 'உருப்படிகள்'),
  'panel.passages': (plural) => (plural === 1 ? 'பகுதி' : 'பகுதிகள்'),
  'panel.linksCounted': (plural) => (plural === 1 ? 'இணைப்பு' : 'இணைப்புகள்'),
  'panel.versesCounted': (plural) => (plural === 1 ? 'வசனம்' : 'வசனங்கள்'),

  'words.heading': (language) => `அதே ${language} சொல்`,
  'words.note': 'வேறு எங்கெல்லாம் வருகிறது',
  'words.counted': (plural) => (plural === 1 ? 'சொல்' : 'சொற்கள்'),
  'words.showMore': (count) => `இன்னும் ${count} காட்டு`,
  'language.hebrew': 'எபிரெயச்',
  'language.greek': 'கிரேக்கச்',
  'words.credit': (max) =>
    `, கேம்பிரிட்ஜ் டின்டேல் ஹவுஸின் பணியை அடிப்படையாகக் கொண்டது; அகராதி வடிவங்களாகச் ` +
    `சுருக்கப்பட்டது. ${max}-க்கும் மேற்பட்ட வசனங்களில் வரும் சொற்கள் விடப்பட்டுள்ளன.`,
  'words.creditLabel': 'சொற்கள்:',

  'loading.data': (verses, links) =>
    `${verses} வசனங்களும் ${links} குறுக்குக் குறிப்புகளும் ஏற்றப்படுகின்றன…`,
  'error.datasetUnavailable':
    'வேதாகமத் தரவின் இந்தப் பகுதியை ஏற்ற முடியவில்லை. இணைய இணைப்பைச் சரிபார்த்து மீண்டும் ' +
    'முயலுங்கள்.',
  'error.retry': 'மீண்டும் முயல்',
  'error.viewFailed': (view, message) => `${view} தொடங்கவில்லை: ${message}`,

  'threads.direction': 'இழைகளின் திசை',
  'threads.outgoing': 'சுட்டுபவை',
  'threads.incoming': 'சுட்டப்படுபவை',
  'threads.both': 'இரண்டும்',
  'threads.verse': (number) => `வசனம் ${number}: அதன் இணைப்புகளைக் காட்டு`,
  'verse.printedWith': (abbreviation, verse) =>
    `${abbreviation} பதிப்பில் இந்த வசனம் ${verse} உடன் சேர்த்து அச்சிடப்பட்டுள்ளது.`,
  'verse.lost': (abbreviation) =>
    `${abbreviation} பதிப்பில் இந்த வசனம் உள்ளது; ஆனால் இது எடுக்கப்பட்ட இலக்கமயமாக்கப்பட்ட உரையில் இல்லை.`,
  'threads.omitted': (abbreviation) =>
    `${abbreviation}-இல் விடப்பட்டுள்ளது (மிகப் பழைய கையெழுத்துப் பிரதிகளில் இல்லை).`,
  'threads.spineHover': (count, plural) =>
    plural === 1
      ? `இங்கிருந்து ${count} இழை · வாசிக்கச் சொடுக்குங்கள்`
      : `இங்கிருந்து ${count} இழைகள் · வாசிக்கச் சொடுக்குங்கள்`,
  'threads.chapters': 'அதிகாரங்கள்',
  'threads.previousChapter': 'முந்தைய அதிகாரம்',
  'threads.nextChapter': 'அடுத்த அதிகாரம்',
  'threads.stage':
    'இந்த அதிகாரத்தின் வசனங்களிலிருந்து, அவற்றின் குறுக்குக் குறிப்புகள் வேதாகமத்தில் ' +
    'சென்றடையும் இடங்களுக்கு இழைகள்; 66 புத்தகங்களும் ஒரு செங்குத்துப் பட்டையாகக் ' +
    'காட்டப்பட்டுள்ளன.',
  'share.verse': (reference) => `${reference}-ஐப் பகிர்`,
  'share.preview': (reference) => `${reference}, அட்டையாக வரையப்பட்டது`,
  'share.preparing': 'அட்டை வரையப்படுகிறது…',
  'share.failed': 'அட்டையை வரைய முடியவில்லை.',
  'share.send': 'பகிர்',
  'share.save': 'படத்தைச் சேமி',
  'share.copyText': 'உரையை நகலெடு',
  'share.copyLink': 'இணைப்பை நகலெடு',
  'share.copied': 'நகலெடுக்கப்பட்டது',
  'share.crossReferences': (count, plural) =>
    plural === 1 ? '1 குறுக்குக் குறிப்பு' : `${count} குறுக்குக் குறிப்புகள்`,
  'arcs.connections': (count, plural) =>
    plural === 1 ? `${count} இணைப்பு` : `${count} இணைப்புகள்`,
  'arcs.stage':
    'குறுக்குக் குறிப்புகளின் வளைவு வரைபடம். நகர்த்த இழுக்கவும் அல்லது அம்புக்குறி ' +
    'விசைகளைப் பயன்படுத்தவும்; பெரிதாக்க உருட்டவும் அல்லது +/- அழுத்தவும்; ஒரு பகுதியைத் ' +
    'தேர்ந்தெடுக்கச் சொடுக்கவும்; நீக்க Escape அழுத்தவும். தொடுதிரையில், ஒரு பகுதியை ' +
    'முன்னோட்டமிடத் தொட்டுப் பிடிக்கவும்.',

  'credits.links': 'இணைப்புகள்:',
  'credits.fromTsk': ', Treasury of Scripture Knowledge-இலிருந்து',
  'credits.reindexed': ', மீண்டும் சுட்டப்பட்டது',
  'credits.toKjv': ' KJV வசன எண்ணிடலுக்கு',
  'credits.text': 'உரை:',
  'credits.inspiredBy': 'உந்துதல்:',
  'credits.inspiration': (title, author) => `${author} உருவாக்கிய ${title}`,

  'footer.source': 'GitHub-இல் மூலக் குறியீடு',
  'footer.sourceLabel': 'GitHub',

  'install.link': 'செயலியை நிறுவு',
  'install.linkLabel': 'நிறுவு',
  'install.title': 'செயலியை நிறுவுங்கள்',
  'install.lede':
    'உங்கள் முகப்புத் திரையில் வைத்து, இணைய இணைப்பு இல்லாமலும் வாசியுங்கள். செயலி அங்காடியோ ' +
    'கணக்கோ தேவையில்லை.',
  'install.now': 'இப்போது நிறுவு',
  'install.device': 'சாதனம்',
  'install.close': 'மூடு',
  'install.whileOnline':
    'இணைய இணைப்பு இருக்கும்போது செயலியை ஒருமுறை திறங்கள்: அப்போதுதான் அது வேதாகம உரையையும் ' +
    'குறுக்குக் குறிப்புகளையும் உங்கள் சாதனத்தில் சேமிக்கும்.',
};
