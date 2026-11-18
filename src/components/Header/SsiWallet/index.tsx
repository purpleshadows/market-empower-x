import { ReactElement } from 'react'
import SsiWalletControl from '@components/@shared/SsiWalletControl'
import { useI18n } from '@context/I18n'
import styles from './index.module.css'

interface SsiWalletProps {
  showConnectedToast?: boolean
  walletRequiredMessage?: string
}

export function SsiWallet({
  showConnectedToast = true,
  walletRequiredMessage
}: SsiWalletProps): ReactElement {
  const { t } = useI18n()
  return (
    <SsiWalletControl
      styles={styles}
      showConnectedToast={showConnectedToast}
      walletRequiredMessage={
        walletRequiredMessage || t('You need to connect your EVM wallet first')
      }
    />
  )
}
