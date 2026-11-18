import PriceUnit from '@components/@shared/Price/PriceUnit'
import Tooltip from '@shared/atoms/Tooltip'
import { getFeeTooltip } from '@utils/feeTooltips'
import { formatDurationLabel } from '@utils/ddo'
import { useI18n } from '@context/I18n'
import styles from './row.module.css'

export function Row({
  price,
  hasPreviousOrder,
  hasDatatoken,
  symbol,
  timeout,
  sign,
  type,
  label,
  tooltip
}: {
  price: string
  hasPreviousOrder?: boolean
  hasDatatoken?: boolean
  symbol?: string
  timeout?: string
  sign?: string
  /** English fee type, also used to pick the tooltip. */
  type?: string
  /** Text shown instead of `type` (already translated). */
  label?: string
  tooltip?: string
}) {
  const { t } = useI18n()
  const tooltipContent = tooltip || getFeeTooltip(type)

  return (
    <div className={styles.priceRow}>
      <div className={styles.sign}>{sign}</div>
      <div className={styles.typeContainer}>
        <div className={styles.type}>{label ?? type}</div>
        {tooltipContent && (
          <Tooltip content={t(tooltipContent)} className={styles.tooltip} />
        )}
      </div>
      <div className={styles.priceColumn}>
        <PriceUnit
          price={hasPreviousOrder || hasDatatoken ? 0 : Number(price)}
          symbol={symbol}
          size="mini"
          className={styles.price}
          explicitZero
        />
        <span className={styles.timeout}>
          {timeout &&
            timeout !== 'Forever' &&
            !hasPreviousOrder &&
            t('for {timeout}', { timeout: formatDurationLabel(timeout, t) })}
        </span>
      </div>
    </div>
  )
}
