import { ReactElement } from 'react'
import Link from 'next/link'
import { useRouter } from 'next/router'

import AuthEntry from './AuthEntry'
import Networks from './UserPreferences/Networks'
import UserPreferences from './UserPreferences'
import Wallet from './Wallet'
import { SsiWallet } from './SsiWallet'
import { useAuth } from '@hooks/useAuth'
import { useMarketMetadata } from '@context/MarketMetadata'
import chrome from '../../../content/brand/chrome.json'
import styles from './EmpowerHeader.module.css'

const catalogueUrl = '/search?sort=indexedMetadata.event.block&sortOrder=desc'

// content/brand/chrome.json is swapped per brand by scripts/apply-brand.cjs
// (brands/<brand>/content/brand/chrome.json).
const { header } = chrome

export default function EmpowerHeader(): ReactElement {
  const router = useRouter()
  const { validatedSupportedChains } = useMarketMetadata()
  const { isAuthenticated, authEnabled } = useAuth()
  const canAccessWalletControls = !authEnabled || isAuthenticated
  const isOnCatalogue = router.pathname === '/search'

  return (
    <nav className={styles.topBar} aria-label="Primary navigation">
      <div className={styles.topBarInner}>
        <Link
          href="/"
          className={styles.logoLink}
          aria-label={header.homeLabel}
        >
          <img
            src={header.logo.src}
            alt={header.logo.alt}
            className={styles.logo}
          />
        </Link>
        <div className={styles.headerActions}>
          <div className={styles.utilityActions}>
            {validatedSupportedChains.length > 1 && <Networks />}
            <UserPreferences />
          </div>
          <button
            type="button"
            className={styles.navPublish}
            onClick={() => router.push('/publish/1')}
          >
            {header.publishLabel}
          </button>
          {!isOnCatalogue && (
            <Link href={catalogueUrl} className={styles.navCatalogue}>
              {header.catalogueLabel}
            </Link>
          )}
          {canAccessWalletControls && (
            <div className={styles.walletControl}>
              <Wallet />
            </div>
          )}
          <AuthEntry
            authenticatedContent={
              <SsiWallet walletRequiredMessage="You need to connect to your wallet first" />
            }
            loginClassName={styles.accountButton}
            buttonContentClassName={styles.accountButtonContent}
            buttonTextClassName={styles.accountButtonText}
            loginLabel={header.accountLabel}
          />
        </div>
      </div>
    </nav>
  )
}
