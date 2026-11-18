import ExplorerLink from '@shared/ExplorerLink'
import styles from './TransactionCount.module.css'
import { useI18n } from '@context/I18n'

export default function TransactionCount({
  txCount,
  chainId,
  txHash
}: {
  txCount: number
  chainId: number
  txHash: string
}) {
  const { t } = useI18n()
  return txHash ? (
    <ExplorerLink
      networkId={chainId}
      path={`/tx/${txHash}`}
      className={styles.txHash}
    >
      {t('View Transaction')}
    </ExplorerLink>
  ) : (
    <span className={styles.txHash}>
      {txCount > 1
        ? t('{count} Transactions', { count: txCount })
        : t('{count} Transaction', { count: txCount })}
    </span>
  )
}
