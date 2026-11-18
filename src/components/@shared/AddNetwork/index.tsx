import { ReactElement, ReactNode } from 'react'
import { useSwitchChain } from 'wagmi'
import Button from '@shared/atoms/Button'
import styles from './index.module.css'
import EthIcon from '@images/eth.svg'
import AddTokenStyles from '../AddToken/index.module.css'
import { useI18n } from '@context/I18n'

interface AddNetworkProps {
  chainId: number
  networkName: string
  logo?: ReactNode
}

export default function AddNetwork({
  chainId,
  networkName,
  logo
}: AddNetworkProps): ReactElement {
  const { t } = useI18n()
  const { switchChain } = useSwitchChain()
  // Keep the network name styled wherever the translation places it.
  const [before, after = ''] = t('Add {network}').split('{network}')

  return (
    <Button
      className={AddTokenStyles.button}
      style="text"
      size="small"
      onClick={() => switchChain({ chainId })}
    >
      <span className={AddTokenStyles.logoWrap}>
        <div className={styles.logo}>{logo || <EthIcon />}</div>
      </span>

      <span className={AddTokenStyles.text}>
        {before}
        <span className={AddTokenStyles.symbol}>{networkName}</span>
        {after}
      </span>
    </Button>
  )
}
