import { ReactElement } from 'react'
import Link from 'next/link'
import { useUserPreferences } from '@context/UserPreferences'
import { useI18n } from '@context/I18n'
import styles from './EmpowerFooter.module.css'

const catalogueUrl = '/search?sort=indexedMetadata.event.block&sortOrder=desc'

export default function EmpowerFooter(): ReactElement {
  const { setShowPPC } = useUserPreferences()
  const { t } = useI18n()

  return (
    <footer className={styles.footer}>
      <div className={styles.grid}>
        <div className={styles.brandColumn}>
          <Link href="/" aria-label={t('Empower-X home')}>
            <img src="/logo.svg" alt="Empower-X" className={styles.logo} />
          </Link>
          <p>
            {t(
              'Advanced data sovereignty portal for federated energy ecosystems and intelligent urban infrastructure.'
            )}
          </p>
        </div>
        <div className={styles.column}>
          <h2>{t('Resources')}</h2>
          <a href="https://docs.empower-x.io/" target="_blank" rel="noreferrer">
            {t('Documentation')}
          </a>
          <a href="https://docs.empower-x.io/" target="_blank" rel="noreferrer">
            {t('API Reference')}
          </a>
          <a href="https://empower-x.io/" target="_blank" rel="noreferrer">
            {t('Trust Center')}
          </a>
        </div>
        <div className={styles.column}>
          <h2>{t('Navigation')}</h2>
          <Link href={catalogueUrl}>{t('Marketplace')}</Link>
          <Link href={catalogueUrl}>{t('Services')}</Link>
          <Link href={catalogueUrl}>{t('Catalogue')}</Link>
          <Link href="/profile">{t('Governance')}</Link>
        </div>
        <div className={styles.column}>
          <h2>{t('Privacy')}</h2>
          <Link href="/privacy/privacy-policy">{t('Privacy Policy')}</Link>
          <Link href="/privacy/terms">{t('Terms of Service')}</Link>
          <Link href="/privacy/cookie-policy" onClick={() => setShowPPC(true)}>
            {t('Cookie Settings')}
          </Link>
        </div>
      </div>
      <div className={styles.bottomBar}>
        <p>
          {t('© {year} Zertifier. All rights reserved.', {
            year: new Date().getFullYear()
          })}
          {process.env.NEXT_PUBLIC_APP_VERSION &&
            ` · v${process.env.NEXT_PUBLIC_APP_VERSION}`}
        </p>
        <div className={styles.socialLinks} aria-label={t('Empower-X links')}>
          <a
            href="https://empower-x.io/"
            target="_blank"
            rel="noreferrer"
            aria-label={t('Empower-X website')}
          >
            <svg viewBox="0 0 24 24" aria-hidden="true">
              <circle cx="12" cy="12" r="9" />
              <path d="M3 12h18M12 3a15 15 0 0 1 0 18M12 3a15 15 0 0 0 0 18" />
            </svg>
          </a>
          <a
            href="https://docs.empower-x.io/"
            target="_blank"
            rel="noreferrer"
            aria-label={t('Empower-X documentation')}
          >
            <svg viewBox="0 0 24 24" aria-hidden="true">
              <circle cx="12" cy="12" r="9" />
              <path d="M3 12h18M12 3a15 15 0 0 1 0 18M12 3a15 15 0 0 0 0 18" />
            </svg>
          </a>
          <a href="mailto:info@empower-x.io" aria-label={t('Email Empower-X')}>
            <svg viewBox="0 0 24 24" aria-hidden="true">
              <rect x="3" y="5" width="18" height="14" />
              <path d="m3 7 9 6 9-6" />
            </svg>
          </a>
        </div>
      </div>
    </footer>
  )
}
