import {
  createContext,
  ReactElement,
  ReactNode,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState
} from 'react'
import {
  detectLocale,
  Locale,
  LOCALE_STORAGE_KEY,
  LOCALES,
  setCurrentLocale,
  translateContent,
  translateText,
  TranslateVars
} from '@utils/i18n'

interface I18nValue {
  locale: Locale
  setLocale: (locale: Locale) => void
  /** Translate an English text: t('Publish Asset'), t('{n} results', { n }). */
  t: (text: string, vars?: TranslateVars) => string
  /** Translate a whole content object (content/*.json). */
  tc: <T>(content: T) => T
  /** Locale for dates and numbers (Intl / toLocaleString). */
  dateLocale: string
}

const fallback: I18nValue = {
  locale: 'en',
  setLocale: () => undefined,
  t: (text, vars) => translateText('en', text, vars),
  tc: (content) => content,
  dateLocale: 'en-GB'
}

const I18nContext = createContext<I18nValue>(fallback)

export function I18nProvider({
  children
}: {
  children: ReactNode
}): ReactElement {
  // The app renders only in the browser (see _app), so the saved language is
  // known before the first paint: no flash of English.
  const [locale, setLocaleState] = useState<Locale>(() => {
    const detected = detectLocale()
    setCurrentLocale(detected)
    return detected
  })

  const setLocale = useCallback((next: Locale) => {
    setCurrentLocale(next)
    setLocaleState(next)
    try {
      window.localStorage.setItem(LOCALE_STORAGE_KEY, next)
    } catch {
      // storage blocked: the choice lasts for this visit only
    }
  }, [])

  useEffect(() => {
    setCurrentLocale(locale)
    document.documentElement.lang = locale
  }, [locale])

  const value = useMemo<I18nValue>(
    () => ({
      locale,
      setLocale,
      t: (text, vars) => translateText(locale, text, vars),
      tc: (content) => translateContent(locale, content),
      dateLocale: LOCALES.find((l) => l.code === locale)?.dateLocale || 'en-GB'
    }),
    [locale, setLocale]
  )

  return <I18nContext.Provider value={value}>{children}</I18nContext.Provider>
}

export function useI18n(): I18nValue {
  return useContext(I18nContext)
}
