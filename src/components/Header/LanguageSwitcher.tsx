import { ReactElement } from 'react'
import { useI18n } from '@context/I18n'
import { LOCALES } from '@utils/i18n'
import styles from './LanguageSwitcher.module.css'

/** EN · CA · ES. The choice is remembered in this browser. */
export default function LanguageSwitcher(): ReactElement {
  const { locale, setLocale, t } = useI18n()
  return (
    <div className={styles.switcher} role="group" aria-label={t('Language')}>
      {LOCALES.map((l) => (
        <button
          key={l.code}
          type="button"
          lang={l.code}
          title={l.name}
          aria-label={l.name}
          aria-pressed={locale === l.code}
          className={locale === l.code ? styles.active : styles.option}
          onClick={() => setLocale(l.code)}
        >
          {l.short}
        </button>
      ))}
    </div>
  )
}
