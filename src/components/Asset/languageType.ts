import { msg } from '@utils/i18n'

interface Language {
  code: string
  name: string
  direction: 'ltr' | 'rtl'
}

// `name` is also the value of the language select (looked up by name), so it
// stays English; translate it only where it is shown: t(language.name).
export const supportedLanguages: Language[] = [
  { code: 'en', name: msg('English'), direction: 'ltr' },
  { code: 'es', name: msg('Spanish'), direction: 'ltr' },
  { code: 'fr', name: msg('French'), direction: 'ltr' },
  { code: 'de', name: msg('German'), direction: 'ltr' },
  { code: 'zh', name: msg('Chinese'), direction: 'ltr' },
  { code: 'ja', name: msg('Japanese'), direction: 'ltr' },
  { code: 'ru', name: msg('Russian'), direction: 'ltr' },
  { code: 'pt', name: msg('Portuguese'), direction: 'ltr' },
  { code: 'ar', name: msg('Arabic'), direction: 'rtl' },
  { code: 'he', name: msg('Hebrew'), direction: 'rtl' },
  { code: 'fa', name: msg('Persian'), direction: 'rtl' },
  { code: 'ur', name: msg('Urdu'), direction: 'rtl' },
  { code: 'hi', name: msg('Hindi'), direction: 'ltr' },
  { code: 'ro', name: msg('Romanian'), direction: 'ltr' },
  { code: 'it', name: msg('Italian'), direction: 'ltr' },
  { code: 'nl', name: msg('Dutch'), direction: 'ltr' },
  { code: 'tr', name: msg('Turkish'), direction: 'ltr' },
  { code: 'ko', name: msg('Korean'), direction: 'ltr' },
  { code: 'pl', name: msg('Polish'), direction: 'ltr' }
]
