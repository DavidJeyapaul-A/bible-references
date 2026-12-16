import type { GenreId } from '../core/bible/genres.ts';
import { enBooks } from './books/en.ts';
import { taBooks } from './books/ta.ts';
import type { BookNames } from './books/types.ts';
import { enGenres } from './genres/en.ts';
import { taGenres } from './genres/ta.ts';
import { enInstall } from './install/en.tsx';
import { taInstall } from './install/ta.tsx';
import type { InstallGuides } from './install/types.ts';
import { en } from './messages/en.ts';
import { ta } from './messages/ta.ts';
import type { LocaleMessages } from './messages/types.ts';
import { DEFAULT_LOCALE_ID, type LocaleId } from './locale-id.ts';
import { LOCALE_TAGS } from './locale-tags.ts';

export interface Locale {
  readonly id: LocaleId;
  /** BCP 47 tag, for `<html lang>` and for `Intl` formatting. */
  readonly tag: string;
  /** The language's name in itself — what the picker shows, because its reader reads it. */
  readonly endonym: string;
  readonly messages: LocaleMessages;
  readonly books: BookNames;
  readonly genres: Readonly<Record<GenreId, string>>;
  readonly install: InstallGuides;
}

const LOCALES: Readonly<Record<LocaleId, Locale>> = {
  en: {
    id: 'en',
    ...LOCALE_TAGS.en,
    messages: en,
    books: enBooks,
    genres: enGenres,
    install: enInstall,
  },
  ta: {
    id: 'ta',
    ...LOCALE_TAGS.ta,
    messages: ta,
    books: taBooks,
    genres: taGenres,
    install: taInstall,
  },
};

export { DEFAULT_LOCALE_ID };

/** Every locale, in the order a picker lists them. */
export const LOCALE_LIST: readonly Locale[] = Object.values(LOCALES);

export function getLocale(id: LocaleId): Locale {
  return LOCALES[id];
}
