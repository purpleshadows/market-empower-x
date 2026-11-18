import { Fragment, ReactElement } from 'react'
import styles from './index.module.css'
import Network from './Network'
import useNetworkMetadata, {
  filterNetworksByType
} from '@hooks/useNetworkMetadata'
import content from '../../../../content/publish/index.json'
import { useMarketMetadata } from '@context/MarketMetadata'
import { useI18n } from '@context/I18n'

export default function AvailableNetworks(): ReactElement {
  const { t, tc } = useI18n()
  const { networksList } = useNetworkMetadata()
  const { validatedSupportedChains } = useMarketMetadata()
  const supportedChainIds = validatedSupportedChains

  const networksMain = filterNetworksByType(
    'mainnet',
    supportedChainIds,
    networksList
  )

  const networksTest = filterNetworksByType(
    'testnet',
    supportedChainIds,
    networksList
  )
  const networkCategories = [
    { title: t('Main'), data: networksMain },
    { title: t('Test'), data: networksTest }
  ]
  const networkList = (networks: number[]) =>
    networks.map((chainId) => (
      <li key={chainId}>
        <Network chainId={chainId} />
      </li>
    ))

  return (
    <div className={styles.content}>
      {tc(content).tooltipAvailableNetworks}
      {networkCategories.map(
        (networkCategory) =>
          networkCategory.data.length > 0 && (
            <Fragment key={networkCategory.title}>
              <h4 className={styles.title}>{networkCategory.title}</h4>
              <ul className={styles.networks}>
                {networkList(networkCategory.data)}
              </ul>
            </Fragment>
          )
      )}
    </div>
  )
}
