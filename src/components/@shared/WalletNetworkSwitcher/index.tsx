import { ReactElement } from 'react'
import styles from './index.module.css'
import useNetworkMetadata, {
  getNetworkDataById,
  getNetworkDisplayName
} from '@hooks/useNetworkMetadata'
import { useAsset } from '@context/Asset'
import { useSwitchChain } from 'wagmi'
import { useIsChainSupportedByConnector } from '@hooks/useDfnsWalletsByChain'
import Button from '@shared/atoms/Button'
import Tooltip from '@shared/atoms/Tooltip'
import { useI18n } from '@context/I18n'

export default function WalletNetworkSwitcher(): ReactElement {
  const { t } = useI18n()
  const { asset } = useAsset()
  const { switchChain } = useSwitchChain()
  const { networksList } = useNetworkMetadata()

  const ddoNetworkId = asset.credentialSubject?.chainId
  const ddoNetworkData = getNetworkDataById(networksList, ddoNetworkId)

  const { isSupported, isDfns, isSignerServer, reason } =
    useIsChainSupportedByConnector(ddoNetworkId)
  const isManagedSignerBlocked = (isDfns || isSignerServer) && !isSupported

  const handleSwitchChain = () => {
    if (!ddoNetworkId || isManagedSignerBlocked) return
    switchChain({ chainId: ddoNetworkId })
  }

  return (
    <div className={styles.networkWarning}>
      <Tooltip
        content={
          isManagedSignerBlocked
            ? reason && t(reason)
            : t(
                'Click to switch your wallet to {network} network to interact with this asset.',
                { network: getNetworkDisplayName(ddoNetworkData) }
              )
        }
      >
        <Button
          style="gradient"
          onClick={handleSwitchChain}
          disabled={isManagedSignerBlocked}
          title={isManagedSignerBlocked && reason ? t(reason) : undefined}
        >
          {isManagedSignerBlocked
            ? isSignerServer
              ? t('Unavailable on Signer Server')
              : t('Unavailable on DFNS')
            : t('Switch Network')}
        </Button>
      </Tooltip>
    </div>
  )
}
