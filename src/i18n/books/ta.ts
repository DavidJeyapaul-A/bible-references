import type { BookNames } from './types.ts';

/**
 * The books in Tamil.
 *
 * Names are the ones the Bible Society of India's Old Version prints — the Tamil Bible nearly
 * every Protestant reader grew up with — so that the axis of the arcs reads the way their own
 * Bible does. Abbreviations are the ones its cross-reference margins and most Tamil sermon notes
 * use (`ஆதி`, `சங்`, `யோவா`).
 *
 * Aliases add the spellings readers type besides those: the Indian Revised Version's names where
 * they differ, `ராஜாக்கள்` without the leading `இ`, and the plural `சங்கீதங்கள்`. Tamil has no
 * accents to fold, so every spelling here is matched exactly as written (see `foldBookName`).
 */
export const taBooks: BookNames = {
  Gen: { name: 'ஆதியாகமம்', abbreviation: 'ஆதி', aliases: ['ஆதி', 'ஆதியா'] },
  Exod: { name: 'யாத்திராகமம்', abbreviation: 'யாத்', aliases: ['யாத்', 'யாத்தி'] },
  Lev: { name: 'லேவியராகமம்', abbreviation: 'லேவி', aliases: ['லேவி', 'லேவிய'] },
  Num: { name: 'எண்ணாகமம்', abbreviation: 'எண்', aliases: ['எண்', 'எண்ணா'] },
  Deut: { name: 'உபாகமம்', abbreviation: 'உபா', aliases: ['உபா'] },
  Josh: { name: 'யோசுவா', abbreviation: 'யோசு', aliases: ['யோசு'] },
  Judg: { name: 'நியாயாதிபதிகள்', abbreviation: 'நியா', aliases: ['நியா', 'நியாயா'] },
  Ruth: { name: 'ரூத்', abbreviation: 'ரூத்', aliases: [] },
  '1Sam': { name: '1 சாமுவேல்', abbreviation: '1சாமு', aliases: ['1சாமு', '1சாமுவே'] },
  '2Sam': { name: '2 சாமுவேல்', abbreviation: '2சாமு', aliases: ['2சாமு', '2சாமுவே'] },
  '1Kgs': {
    name: '1 இராஜாக்கள்',
    abbreviation: '1இரா',
    aliases: ['1இரா', '1ராஜா', '1ராஜாக்கள்', '1அரசர்கள்'],
  },
  '2Kgs': {
    name: '2 இராஜாக்கள்',
    abbreviation: '2இரா',
    aliases: ['2இரா', '2ராஜா', '2ராஜாக்கள்', '2அரசர்கள்'],
  },
  '1Chr': { name: '1 நாளாகமம்', abbreviation: '1நாளா', aliases: ['1நாளா', '1நாள்'] },
  '2Chr': { name: '2 நாளாகமம்', abbreviation: '2நாளா', aliases: ['2நாளா', '2நாள்'] },
  Ezra: { name: 'எஸ்றா', abbreviation: 'எஸ்றா', aliases: ['எஸ்ரா'] },
  Neh: { name: 'நெகேமியா', abbreviation: 'நெகே', aliases: ['நெகே'] },
  Esth: { name: 'எஸ்தர்', abbreviation: 'எஸ்தர்', aliases: ['எஸ்'] },
  Job: { name: 'யோபு', abbreviation: 'யோபு', aliases: [] },
  Ps: {
    name: 'சங்கீதம்',
    abbreviation: 'சங்',
    aliases: ['சங்', 'சங்கீ', 'சங்கீதங்கள்'],
  },
  Prov: { name: 'நீதிமொழிகள்', abbreviation: 'நீதி', aliases: ['நீதி', 'நீதிமொ'] },
  Eccl: { name: 'பிரசங்கி', abbreviation: 'பிர', aliases: ['பிர', 'பிரசங்'] },
  Song: {
    name: 'உன்னதப்பாட்டு',
    abbreviation: 'உன்',
    aliases: ['உன்', 'உன்னத', 'உன்னதப்பாடல்', 'இனிமைமிகுபாடல்'],
  },
  Isa: { name: 'ஏசாயா', abbreviation: 'ஏசா', aliases: ['ஏசா'] },
  Jer: { name: 'எரேமியா', abbreviation: 'எரே', aliases: ['எரே'] },
  Lam: { name: 'புலம்பல்', abbreviation: 'புல', aliases: ['புல', 'புலம்'] },
  Ezek: { name: 'எசேக்கியேல்', abbreviation: 'எசே', aliases: ['எசே', 'எசேக்'] },
  Dan: { name: 'தானியேல்', abbreviation: 'தானி', aliases: ['தானி', 'தானியல்'] },
  Hos: { name: 'ஓசியா', abbreviation: 'ஓசி', aliases: ['ஓசி'] },
  Joel: { name: 'யோவேல்', abbreviation: 'யோவே', aliases: ['யோவே'] },
  Amos: { name: 'ஆமோஸ்', abbreviation: 'ஆமோ', aliases: ['ஆமோ'] },
  Obad: { name: 'ஒபதியா', abbreviation: 'ஒப', aliases: ['ஒப', 'ஒபதி'] },
  Jonah: { name: 'யோனா', abbreviation: 'யோனா', aliases: [] },
  Mic: { name: 'மீகா', abbreviation: 'மீகா', aliases: [] },
  Nah: { name: 'நாகூம்', abbreviation: 'நாகூ', aliases: ['நாகூ'] },
  Hab: { name: 'ஆபகூக்', abbreviation: 'ஆப', aliases: ['ஆப', 'ஆபகூ'] },
  Zeph: { name: 'செப்பனியா', abbreviation: 'செப்', aliases: ['செப்'] },
  Hag: { name: 'ஆகாய்', abbreviation: 'ஆகா', aliases: ['ஆகா'] },
  Zech: { name: 'சகரியா', abbreviation: 'சக', aliases: ['சக', 'சகரி'] },
  Mal: { name: 'மல்கியா', abbreviation: 'மல்', aliases: ['மல்', 'மல்கி'] },
  Matt: { name: 'மத்தேயு', abbreviation: 'மத்', aliases: ['மத்', 'மத்தே'] },
  Mark: { name: 'மாற்கு', abbreviation: 'மாற்', aliases: ['மாற்'] },
  Luke: { name: 'லூக்கா', abbreviation: 'லூக்', aliases: ['லூக்'] },
  John: { name: 'யோவான்', abbreviation: 'யோவா', aliases: ['யோவா'] },
  Acts: {
    name: 'அப்போஸ்தலருடைய நடபடிகள்',
    abbreviation: 'அப்',
    aliases: ['அப்', 'அப்போ', 'அப்போஸ்தலர்', 'அப்போஸ்தலர்நடபடிகள்', 'நடபடிகள்'],
  },
  Rom: { name: 'ரோமர்', abbreviation: 'ரோம', aliases: ['ரோம'] },
  '1Cor': { name: '1 கொரிந்தியர்', abbreviation: '1கொரி', aliases: ['1கொரி', '1கொ'] },
  '2Cor': { name: '2 கொரிந்தியர்', abbreviation: '2கொரி', aliases: ['2கொரி', '2கொ'] },
  Gal: { name: 'கலாத்தியர்', abbreviation: 'கலா', aliases: ['கலா'] },
  Eph: { name: 'எபேசியர்', abbreviation: 'எபே', aliases: ['எபே'] },
  Phil: { name: 'பிலிப்பியர்', abbreviation: 'பிலி', aliases: ['பிலி'] },
  Col: { name: 'கொலோசெயர்', abbreviation: 'கொலோ', aliases: ['கொலோ'] },
  '1Thess': {
    name: '1 தெசலோனிக்கேயர்',
    abbreviation: '1தெச',
    aliases: ['1தெச', '1தெசலோ'],
  },
  '2Thess': {
    name: '2 தெசலோனிக்கேயர்',
    abbreviation: '2தெச',
    aliases: ['2தெச', '2தெசலோ'],
  },
  '1Tim': { name: '1 தீமோத்தேயு', abbreviation: '1தீமோ', aliases: ['1தீமோ', '1தீமோத்'] },
  '2Tim': { name: '2 தீமோத்தேயு', abbreviation: '2தீமோ', aliases: ['2தீமோ', '2தீமோத்'] },
  Titus: { name: 'தீத்து', abbreviation: 'தீத்து', aliases: ['தீத்'] },
  Phlm: { name: 'பிலேமோன்', abbreviation: 'பிலே', aliases: ['பிலே'] },
  Heb: { name: 'எபிரெயர்', abbreviation: 'எபி', aliases: ['எபி', 'எபிரே'] },
  Jas: { name: 'யாக்கோபு', abbreviation: 'யாக்', aliases: ['யாக்'] },
  '1Pet': { name: '1 பேதுரு', abbreviation: '1பேது', aliases: ['1பேது', '1பே'] },
  '2Pet': { name: '2 பேதுரு', abbreviation: '2பேது', aliases: ['2பேது', '2பே'] },
  '1John': { name: '1 யோவான்', abbreviation: '1யோவா', aliases: ['1யோவா', '1யோ'] },
  '2John': { name: '2 யோவான்', abbreviation: '2யோவா', aliases: ['2யோவா', '2யோ'] },
  '3John': { name: '3 யோவான்', abbreviation: '3யோவா', aliases: ['3யோவா', '3யோ'] },
  Jude: { name: 'யூதா', abbreviation: 'யூதா', aliases: [] },
  Rev: {
    name: 'வெளிப்படுத்தின விசேஷம்',
    abbreviation: 'வெளி',
    aliases: ['வெளி', 'வெளிப்', 'வெளிப்படுத்துதல்', 'வெளிப்படுத்தல்', 'திருவெளிப்பாடு'],
  },
};
