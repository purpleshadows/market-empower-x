import { ReactElement } from 'react'
import { useUserPreferences } from '@context/UserPreferences'
import { useSsiWallet } from '@context/SsiWallet'
import Input from '@shared/FormInput'
import Loader from '@shared/atoms/Loader'
import useSsiChainGuard from '@hooks/useSsiChainGuard'
import { useAccount } from 'wagmi'
import styles from './SsiWalletApiOption.module.css'
import { useI18n } from '@context/I18n'

export default function SsiWalletApiOption(): ReactElement {
  const { t } = useI18n()
  const { isConnected } = useAccount()
  const { showSsiWalletModule, setShowSsiWalletModule } = useUserPreferences()
  const { isSsiSessionHydrating } = useSsiWallet()
  const { ensureAllowedChainForSsi } = useSsiChainGuard()

  if (!isConnected) {
    return null
  }

  function handleToggleSsiWalletModal() {
    if (showSsiWalletModule) {
      setShowSsiWalletModule(false)
      return
    }

    if (!ensureAllowedChainForSsi()) return

    setShowSsiWalletModule(true)
  }

  return (
    <Input
      label={t('Ssi Wallet API')}
      help={t('Set a new SSI wallet API.')}
      name="ssiWalletApi"
      type="checkbox"
      options={[t('Update SSI Wallet API')]}
      checked={showSsiWalletModule}
      disabled={isSsiSessionHydrating}
      onChange={handleToggleSsiWalletModal}
      additionalComponent={
        isSsiSessionHydrating ? (
          <div className={styles.loadingRow}>
            <Loader variant="primary" noMargin />
            <span>{t('Connecting SSI...')}</span>
          </div>
        ) : undefined
      }
    />
  )
}
