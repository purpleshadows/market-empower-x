// Catalan and Spanish versions of the marketplace.
//
// The interface is written in English. Translations are dictionaries keyed by
// the English text (content/i18n/<lang>/*.json), so:
//   - a text without a translation simply shows in English, nothing breaks;
//   - code changes stay small: 'Publish Asset' becomes t('Publish Asset').
// Placeholders use braces: t('{count} results', { count: 3 }); the translation
// keeps the same {count}. `npm run i18n:check` lists texts still missing.
//
// Use the hook useI18n() (src/@context/I18n.tsx) inside components. Outside React
// (toasts in utils, etc.) use translate(), which follows the current language.
import { messages } from './i18nMessages'

export type Locale = 'en' | 'ca' | 'es'

export const LOCALES: {
  code: Locale
  name: string
  short: string
  connectKit: 'en-US' | 'ca-AD' | 'es-ES'
  dateLocale: string
}[] = [
  {
    code: 'en',
    name: 'English',
    short: 'EN',
    connectKit: 'en-US',
    dateLocale: 'en-GB'
  },
  {
    code: 'ca',
    name: 'Català',
    short: 'CA',
    connectKit: 'ca-AD',
    dateLocale: 'ca-ES'
  },
  {
    code: 'es',
    name: 'Español',
    short: 'ES',
    connectKit: 'es-ES',
    dateLocale: 'es-ES'
  }
]

export const DEFAULT_LOCALE: Locale = 'en'
export const LOCALE_STORAGE_KEY = 'marketLanguage'

export function isLocale(value: unknown): value is Locale {
  return LOCALES.some((l) => l.code === value)
}

/** Saved choice, else the browser's language if it is Catalan or Spanish, else English. */
export function detectLocale(): Locale {
  if (typeof window === 'undefined') return DEFAULT_LOCALE
  try {
    const saved = window.localStorage.getItem(LOCALE_STORAGE_KEY)
    if (isLocale(saved)) return saved
  } catch {
    // storage blocked: fall through to the browser language
  }
  const langs = window.navigator?.languages?.length
    ? window.navigator.languages
    : [window.navigator?.language]
  for (const lang of langs) {
    const code = String(lang || '')
      .toLowerCase()
      .slice(0, 2)
    if (isLocale(code)) return code
  }
  return DEFAULT_LOCALE
}

export type TranslateVars = Record<string, string | number | undefined | null>

function interpolate(text: string, vars?: TranslateVars): string {
  if (!vars) return text
  return text.replace(/\{(\w+)\}/g, (match, name) =>
    vars[name] === undefined || vars[name] === null ? match : String(vars[name])
  )
}

/** Translate one English text into `locale`; falls back to the English text. */
export function translateText(
  locale: Locale,
  text: string,
  vars?: TranslateVars
): string {
  if (typeof text !== 'string') return text
  const dict = locale === 'en' ? undefined : messages[locale]
  const found = dict?.[text]
  return interpolate(found || text, vars)
}

// Keys whose values are identifiers or form values, never shown as prose.
// Option lists are values too: translate their labels where they are rendered.
const CONTENT_SKIP_KEYS = new Set([
  'name',
  'type',
  'value',
  'id',
  'url',
  'href',
  'link',
  'key',
  'options',
  'pattern',
  'icon',
  'image',
  'slug',
  'path',
  'chainId',
  'chainIds',
  'policy',
  'language',
  'date',
  'dateFormat',
  'ctaTo',
  // links of a checkbox's options; the 404 page translates its action titles
  'actions',
  // form field size and step status: values the code reads
  'size',
  'status',
  // site and cookie settings, a select's style and a header-name example
  'siteUrl',
  'siteImage',
  'cookieName',
  'selectStyle',
  'placeholder_value',
  // field values that show a field's disclaimer (compared with the form value)
  'disclaimerValues'
])

/**
 * Deep-translate a content object (content/*.json): every string under a
 * non-technical key is looked up in the dictionary. Returns a new object.
 */
export function translateContent<T>(locale: Locale, content: T): T {
  if (locale === 'en' || content === null || content === undefined)
    return content
  const walk = (value: unknown, key?: string): unknown => {
    if (key && CONTENT_SKIP_KEYS.has(key)) return value
    if (typeof value === 'string') return translateText(locale, value)
    if (Array.isArray(value)) return value.map((v) => walk(v))
    if (value && typeof value === 'object') {
      const out: Record<string, unknown> = {}
      for (const [k, v] of Object.entries(value)) out[k] = walk(v, k)
      return out
    }
    return value
  }
  return walk(content) as T
}

// Current language for code outside React (set by the I18n provider).
let currentLocale: Locale = DEFAULT_LOCALE

export function setCurrentLocale(locale: Locale): void {
  currentLocale = locale
}

export function getCurrentLocale(): Locale {
  return currentLocale
}

/**
 * Marks an English text kept in a constant (menus, option labels…) so the
 * checker finds it; translate it where it is shown: t(ITEM.label).
 */
export function msg(text: string): string {
  return text
}

/** translateText() in the current language, for code outside components. */
export function translate(text: string, vars?: TranslateVars): string {
  return translateText(currentLocale, text, vars)
}
