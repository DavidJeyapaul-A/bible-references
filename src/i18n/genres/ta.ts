import type { GenreId } from '../../core/bible/genres.ts';

/** The ten genres in Tamil, in the words of the Old Version's own book titles where it has them. */
export const taGenres: Readonly<Record<GenreId, string>> = {
  law: 'நியாயப்பிரமாணம்',
  history: 'வரலாற்று நூல்கள்',
  poetry: 'கவிதையும் ஞானமும்',
  'major-prophets': 'பெரிய தீர்க்கதரிசிகள்',
  'minor-prophets': 'சிறிய தீர்க்கதரிசிகள்',
  gospels: 'சுவிசேஷங்கள்',
  acts: 'நடபடிகள்',
  'pauline-epistles': 'பவுலின் நிருபங்கள்',
  'general-epistles': 'பொது நிருபங்கள்',
  revelation: 'வெளிப்படுத்தல்',
};
