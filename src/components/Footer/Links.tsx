import { ReactElement } from 'react'
import { useUserPreferences } from '@context/UserPreferences'
import styles from './Links.module.css'
import { useMarketMetadata } from '@context/MarketMetadata'
import Link from 'next/link'
import { useI18n } from '@context/I18n'

interface CookieSettingsButtonProps {
  onClick: () => void
}

function CookieSettingsButton({
  onClick
}: CookieSettingsButtonProps): ReactElement {
  const { t } = useI18n()
  return (
    <button type="button" className={styles.linkButton} onClick={onClick}>
      {t('Cookie Settings')}
    </button>
  )
}

export default function Links(): ReactElement {
  const { appConfig, siteContent } = useMarketMetadata()
  const { setShowPPC } = useUserPreferences()
  const { t } = useI18n()

  const { content, privacyTitle } = siteContent.footer
  const showCookieSettings = appConfig.privacyPreferenceCenter === 'true'
  const openCookieSettings = () => setShowPPC(true)

  return (
    <div className={styles.container}>
      {content?.map(
        (section) =>
          // siteContent is already translated: compare with the translated title
          section.title !== t('Privacy') && (
            <div key={section.title} className={styles.section}>
              <p className={styles.title}>{section.title}</p>
              <div className={styles.links}>
                {section.links.map((e) => {
                  if (e.name === 'Cookie Settings') {
                    return showCookieSettings ? (
                      <CookieSettingsButton
                        key={`${e.name}-${e.link}`}
                        onClick={openCookieSettings}
                      />
                    ) : null
                  }
                  if (e.name === 'Cookie Policy') {
                    return (
                      <Link
                        key={`${e.name}-${e.link}`}
                        className={styles.link}
                        href="/privacy/cookie-policy"
                      >
                        {t('Cookie Policy')}
                      </Link>
                    )
                  }
                  if (e.name === 'Privacy') {
                    return (
                      <Link
                        key={`${e.name}-${e.link}`}
                        className={styles.link}
                        href="/privacy/privacy-policy"
                      >
                        {t(e.name)}
                      </Link>
                    )
                  }
                  if (e.name === 'Imprint') {
                    return (
                      <Link
                        key={`${e.name}-${e.link}`}
                        className={styles.link}
                        href="/privacy/imprint"
                      >
                        {t(e.name)}
                      </Link>
                    )
                  }
                  const isInternalLink = e.link.startsWith('/')
                  return isInternalLink ? (
                    <Link
                      key={`${e.name}-${e.link}`}
                      className={styles.link}
                      href={e.link}
                    >
                      {e.name === 'Log' ? (
                        <>
                          <span>{t('Log')}</span>
                          <span className={styles.logIcon}>&nbsp;↗</span>{' '}
                        </>
                      ) : (
                        t(e.name)
                      )}
                    </Link>
                  ) : (
                    <a
                      key={`${e.name}-${e.link}`}
                      className={styles.link}
                      href={e.link}
                      target="_blank"
                      rel="noopener noreferrer"
                    >
                      {e.name === 'Log' ? (
                        <>
                          <span>{t('Log')}</span>
                          <span className={styles.logIcon}>&nbsp;↗</span>{' '}
                        </>
                      ) : (
                        t(e.name)
                      )}
                    </a>
                  )
                })}
              </div>
            </div>
          )
      )}
      <div className={styles.section}>
        <p className={styles.title}>{privacyTitle}</p>
        <div className={styles.links}>
          <Link className={styles.link} href="/privacy/imprint">
            {t('Imprint')}
          </Link>
          <Link className={styles.link} href="/privacy/terms">
            {t('Terms & Conditions')}
          </Link>
          <Link className={styles.link} href="/privacy/privacy-policy">
            {t('Privacy Policy')}
          </Link>
          <Link
            className={styles.link}
            href="/privacy/data-portal-usage-agreement"
          >
            {t('Data Portal Usage Agreement')}
          </Link>

          <Link className={styles.link} href="/privacy/cookie-policy">
            {t('Cookie Policy')}
          </Link>
          {showCookieSettings && (
            <CookieSettingsButton onClick={openCookieSettings} />
          )}
        </div>
      </div>
    </div>
  )
}
