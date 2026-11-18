import { ReactElement } from 'react'
import Link from 'next/link'
import { useRouter } from 'next/router'

import AuthEntry from './AuthEntry'
import Networks from './UserPreferences/Networks'
import UserPreferences from './UserPreferences'
import LanguageSwitcher from './LanguageSwitcher'
import Wallet from './Wallet'
import { SsiWallet } from './SsiWallet'
import { useAuth } from '@hooks/useAuth'
import { useMarketMetadata } from '@context/MarketMetadata'
import { useI18n } from '@context/I18n'
import styles from './EmpowerHeader.module.css'

const catalogueUrl = '/search?sort=indexedMetadata.event.block&sortOrder=desc'

export default function EmpowerHeader(): ReactElement {
  const router = useRouter()
  const { t } = useI18n()
  const { validatedSupportedChains } = useMarketMetadata()
  const { isAuthenticated, authEnabled } = useAuth()
  const canAccessWalletControls = !authEnabled || isAuthenticated
  const isOnCatalogue = router.pathname === '/search'

  return (
    <nav className={styles.topBar} aria-label={t('Primary navigation')}>
      <div className={styles.topBarInner}>
        <Link
          href="/"
          className={styles.logoLink}
          aria-label={t('Empower-X home')}
        >
          <img src="/logo.svg" alt="Empower-X" className={styles.logo} />
        </Link>
        <div className={styles.headerActions}>
          <div className={styles.utilityActions}>
            <LanguageSwitcher />
            {validatedSupportedChains.length > 1 && <Networks />}
            <UserPreferences />
          </div>
          <button
            type="button"
            className={styles.navPublish}
            onClick={() => router.push('/publish/1')}
          >
            {t('Publish Asset')}
          </button>
          {!isOnCatalogue && (
            <Link href={catalogueUrl} className={styles.navCatalogue}>
              {t('Go to Catalogue')}
            </Link>
          )}
          {canAccessWalletControls && (
            <div className={styles.walletControl}>
              <Wallet />
            </div>
          )}
          <AuthEntry
            authenticatedContent={
              <SsiWallet
                walletRequiredMessage={t(
                  'You need to connect to your wallet first'
                )}
              />
            }
            loginClassName={styles.accountButton}
            buttonContentClassName={styles.accountButtonContent}
            buttonTextClassName={styles.accountButtonText}
            loginLabel={t('Account')}
          />
        </div>
      </div>
    </nav>
  )
}
