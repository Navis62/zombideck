import { cs } from './cs.ts';
import { de } from './de.ts';
import { en } from './en.ts';
import { es } from './es.ts';
import { fr } from './fr.ts';
import { it } from './it.ts';
import { pl } from './pl.ts';
import { pt } from './pt.ts';
import { ru } from './ru.ts';
import { uk } from './uk.ts';

import type { TranslationKey } from './fr.ts';

export type { TranslationKey };

export const TRANSLATIONS = { fr, en, de, es, it, pl, pt, ru, uk, cs };
export type Language = keyof typeof TRANSLATIONS;
export const LANGUAGE_NAMES: Record<Language, string> = {
  fr: 'Français',
  en: 'English',
  de: 'Deutsch',
  es: 'Español',
  it: 'Italiano',
  pl: 'Polski',
  pt: 'Português (BR)',
  ru: 'Русский',
  uk: 'Українська',
  cs: 'Čeština',
};

export type Translate = (key: TranslationKey, params?: Record<string, string | number>) => string;

/** A French word starting with a vowel sound takes "d’" instead of "de" ("Ruée d’Opérateurs"); h and y are left alone ("Héros" is aspirated, "Yeti" starts with a consonant sound). */
const FRENCH_ELISION = /^[aeiouàâæéèêëîïôœùûü]/i;

/** Translates the interface and what is printed on the cards alike. */
export const translator =
  (language: Language): Translate =>
  (key, params = {}) =>
    Object.entries(params).reduce((text, [name, value]) => {
      const filled = String(value);
      const elided = language === 'fr' && FRENCH_ELISION.test(filled) ? text.replaceAll(`de {${name}}`, `d’{${name}}`) : text;
      return elided.replaceAll(`{${name}}`, filled);
    }, TRANSLATIONS[language][key] as string);

export const isLanguage = (value: string | null | undefined): value is Language =>
  // Own keys only: `in` would also accept inherited names such as "toString".
  !!value && Object.hasOwn(LANGUAGE_NAMES, value);
