import { LOCALES, type Locale } from "../../domain/criteria.ts";

const LOCALE_KEY = "locale";
const DEFAULT_LOCALE: Locale = "en";

export const parseLocale = (raw: string | null): Locale | null =>
  LOCALES.find((locale) => locale === raw) ?? null;

export const getStoredLocale = (): Locale =>
  parseLocale(localStorage.getItem(LOCALE_KEY)) ?? DEFAULT_LOCALE;
export const setStoredLocale = (locale: Locale): void => localStorage.setItem(LOCALE_KEY, locale);
