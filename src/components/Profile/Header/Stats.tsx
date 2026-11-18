import { ReactElement, useState } from 'react'
import NumberUnit from './NumberUnit'
import styles from './Stats.module.css'
import { useProfile } from '@context/Profile'
import EscrowWithdrawModal from './EscrowWithdrawModal'
import { formatToFixedNoRounding } from '@utils/numbers'
import { parseTokenSelection } from './TokenSelector'
import { useChainId } from 'wagmi'
import { useI18n } from '@context/I18n'
import useNetworkMetadata, {
  getNetworkDataById,
  getNetworkDisplayName
} from '@hooks/useNetworkMetadata'

function TokenAmount({
  amount,
  token
}: {
  amount: string
  token: string
}): ReactElement {
  const value = `${amount} ${token}`

  return (
    <span className={styles.tokenAmount} title={value}>
      <span>{amount}</span>
      <span className={styles.tokenSymbol}>{token}</span>
    </span>
  )
}

export default function Stats({
  selectedToken
}: {
  selectedToken?: string
}): ReactElement {
  const {
    activeAssetsTotal,
    activeSales,
    activeDownloadsTotal,
    revenue,
    revenueByNetwork,
    escrowFundsByToken,
    tokenBalancesByToken,
    ownAccount
  } = useProfile()
  const activeChainId = useChainId()
  const activeChainIdString = activeChainId?.toString()
  const { networksList } = useNetworkMetadata()
  const [showModal, setShowModal] = useState(false)
  const { t } = useI18n()

  const activeToken =
    selectedToken ||
    Object.keys(revenueByNetwork?.[activeChainIdString] || {}).map(
      (symbol) => `${activeChainIdString}:${symbol}`
    )[0] ||
    Object.keys(escrowFundsByToken || {})[0] ||
    (!activeChainIdString ? Object.keys(revenue || {})[0] : '') ||
    ''
  const { chainId: selectedChainId, symbol: selectedSymbol } =
    parseTokenSelection(activeToken)
  const selectedRevenue = selectedChainId
    ? revenueByNetwork?.[selectedChainId]?.[selectedSymbol] || 0
    : revenue?.[selectedSymbol] || 0
  const selectedEscrow =
    (!selectedChainId || selectedChainId === activeChainIdString
      ? escrowFundsByToken?.[selectedSymbol]
      : null) || null
  const selectedEscrowAvailable = selectedEscrow?.available || '0'
  const selectedEscrowLocked = selectedEscrow?.locked || '0'
  const selectedBalance = tokenBalancesByToken?.[selectedSymbol]?.balance || '0'
  const hasAvailable = Number(selectedEscrowAvailable) > 0
  const selectedNetworkName = selectedChainId
    ? getNetworkDisplayName(
        getNetworkDataById(networksList, Number(selectedChainId))
      )
    : ''

  return (
    <div className={styles.stats}>
      <NumberUnit
        label={activeSales === 1 ? t('Sale') : t('Sales')}
        value={activeSales < 0 ? 0 : activeSales}
      />
      <NumberUnit label={t('Published')} value={activeAssetsTotal} />
      <NumberUnit label={t('Downloads')} value={activeDownloadsTotal} />
      {activeToken && (
        <NumberUnit
          label={t('Revenue')}
          value={
            <TokenAmount
              amount={formatToFixedNoRounding(selectedRevenue, 3)}
              token={selectedSymbol}
            />
          }
          tooltip={selectedNetworkName || undefined}
        />
      )}
      {ownAccount && activeToken && (
        <>
          <NumberUnit
            label={t('Balance')}
            value={
              <TokenAmount
                amount={formatToFixedNoRounding(selectedBalance, 3)}
                token={selectedSymbol}
              />
            }
            tooltip={
              selectedChainId === activeChainIdString
                ? selectedNetworkName
                : undefined
            }
          />
          <NumberUnit
            label={t('Escrow Locked Funds')}
            value={
              <TokenAmount
                amount={formatToFixedNoRounding(selectedEscrowLocked, 3)}
                token={selectedSymbol}
              />
            }
            tooltip={
              selectedChainId === activeChainIdString
                ? selectedNetworkName
                : undefined
            }
          />
          <div
            onClick={hasAvailable ? () => setShowModal(true) : undefined}
            style={{ cursor: hasAvailable ? 'pointer' : 'default' }}
          >
            <NumberUnit
              label={t('Escrow Available Funds')}
              value={
                <TokenAmount
                  amount={formatToFixedNoRounding(selectedEscrowAvailable, 3)}
                  token={selectedSymbol}
                />
              }
              tooltip={
                selectedChainId === activeChainIdString
                  ? selectedNetworkName
                  : undefined
              }
            />
            {hasAvailable && (
              <span className={styles.withdrawHint}>
                👉 {t('Click to Withdraw')} 👈
              </span>
            )}
          </div>
        </>
      )}

      {showModal && selectedEscrow && (
        <EscrowWithdrawModal
          escrowFunds={selectedEscrow}
          onClose={() => setShowModal(false)}
        />
      )}
    </div>
  )
}
