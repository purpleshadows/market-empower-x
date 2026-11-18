import { Fragment, useState } from 'react'
import Link from 'next/link'
import { useAuth } from '@hooks/useAuth'
import { useI18n } from '@context/I18n'
import { useUserPreferences } from '@context/UserPreferences'
import { authConfig } from '../../../config/auth.config'
import { authSignupCopy, siteTitle } from '../constants'
import { SsoIcon } from '../SsoIcons'
import styles from './SignupForm.module.css'

export default function SignupForm() {
  const { beginOidcFlow } = useAuth()
  const { t } = useI18n()
  const { privacyPolicySlug } = useUserPreferences()
  const [isSubmitting, setIsSubmitting] = useState(false)

  const handleOIDCSignup = async () => {
    setIsSubmitting(true)
    try {
      await beginOidcFlow('signup')
    } catch {
      setIsSubmitting(false)
    }
  }

  const showOIDC = authConfig.oidc.issuer && authConfig.oidc.clientId

  // The translated sentence keeps {terms} and {privacy}; swap them for links.
  const termsLinks: Record<string, JSX.Element> = {
    '{terms}': (
      <Link href={`${privacyPolicySlug}#terms-and-conditions`}>
        {t(authSignupCopy.termsLabel)}
      </Link>
    ),
    '{privacy}': (
      <Link href={`${privacyPolicySlug}#privacy-policy`}>
        {t(authSignupCopy.privacyLabel)}
      </Link>
    )
  }
  const termsParts = t(authSignupCopy.termsText).split(
    /(\{terms\}|\{privacy\})/
  )

  return (
    <div>
      <div className={styles.formHeader}>
        <h2 className={styles.title}>{t(authSignupCopy.title)}</h2>
        <p className={styles.subtitle}>{t(authSignupCopy.subtitle)}</p>
      </div>

      <div className={styles.socialButtons}>
        {showOIDC && (
          <button
            type="button"
            onClick={handleOIDCSignup}
            className={`${styles.socialButton} ${
              isSubmitting ? styles.loading : ''
            }`}
          >
            <span className={styles.buttonContent}>
              <SsoIcon variant="user_plus" className={styles.icon} />
              <span>
                {isSubmitting
                  ? t(authSignupCopy.ssoLoadingLabel)
                  : t(authSignupCopy.ssoLabel, { siteTitle })}
              </span>
            </span>
          </button>
        )}
      </div>

      <div className={styles.terms}>
        {termsParts.map((part, index) => (
          <Fragment key={index}>{termsLinks[part] || part}</Fragment>
        ))}
      </div>
    </div>
  )
}
