import { ReactElement } from 'react'
import { useI18n } from '@context/I18n'
import { getFeeTooltip } from '@utils/feeTooltips'
import PricingRow from './PricingRow'
import styles from './index.module.css'

interface RowItemProps {
  itemName: string
  value: string | number
  valueParts?: Array<{ value: string; symbol: string }>
  duration?: string
  valueType?: 'escrow' | 'deposit' | 'default'
  symbol?: string
  isValueLoading?: boolean
}

export default function RowItem({
  itemName,
  value,
  valueParts,
  duration,
  valueType,
  symbol,
  isValueLoading
}: RowItemProps): ReactElement {
  const { t } = useI18n()
  // itemName is a fixed English row name (msg() in Review): the fee tooltip
  // is looked up from the English, the label is shown translated.
  return (
    <PricingRow
      itemName={t(itemName)}
      tooltip={getFeeTooltip(itemName)}
      value={value}
      valueParts={valueParts}
      duration={duration}
      valueType={valueType}
      symbol={symbol}
      isValueLoading={isValueLoading}
      showLeader={true}
      className={styles.listRow}
    />
  )
}
