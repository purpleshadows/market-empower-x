import { ReactElement, useState } from 'react'
import styles from './ServiceCard.module.css'
import { Service } from 'src/@types/ddo/Service'
import ServiceTypeIcon from '@shared/ServiceTypeIcon'
import { formatDurationLabel, formatServiceTimeout } from '@utils/ddo'
import { assetStateToString, isAssetOrderableState } from '@utils/assetState'
import { State } from 'src/@types/ddo/State'
import { useI18n } from '@context/I18n'
import { msg } from '@utils/i18n'
import { assetStateLabel } from './assetStateLabel'

// Service types are identifiers ('access', 'compute'); translate the shown text.
const SERVICE_TYPE_LABELS: Record<string, string> = {
  access: msg('access'),
  compute: msg('compute')
}

export default function ServiceCard({
  service,
  accessDetails,
  onClick,
  isClickable
}: {
  service: Service
  accessDetails: AccessDetails
  onClick: () => void
  isClickable?: boolean
}): ReactElement {
  const { t } = useI18n()
  const [expanded, setExpanded] = useState(false)
  const [isHovered, setIsHovered] = useState(false)

  if (!accessDetails) return null
  const clickable =
    (isClickable ?? true) && isAssetOrderableState(service.state)
  const description = service.description?.['@value']
  const stateLabel =
    service.state === State.EndOfLife
      ? t('End of life')
      : service.state === State.OrderingIsTemporaryDisabled
      ? t('Ordering temporarily disabled')
      : assetStateLabel(assetStateToString(service.state)) || t('Unknown')
  const disabledMessage =
    service.state === State.EndOfLife
      ? t('This service has reached its end of life and cannot be ordered.')
      : service.state === State.OrderingIsTemporaryDisabled
      ? t(
          'Ordering is temporarily disabled for this service. Please try again later.'
        )
      : undefined
  const timeoutLabel = formatDurationLabel(
    formatServiceTimeout(service.timeout),
    t
  )
  const typeLabel = SERVICE_TYPE_LABELS[service.type]
    ? t(SERVICE_TYPE_LABELS[service.type])
    : service.type

  return (
    <div
      aria-disabled={!clickable}
      onClick={(e) => {
        if (!clickable) {
          e.preventDefault()
          e.stopPropagation()
          return
        }
        onClick()
      }}
      className={`${styles.service} ${!clickable ? styles.disabled : ''}`}
      onMouseEnter={() => clickable && setIsHovered(true)}
      onMouseLeave={() => clickable && setIsHovered(false)}
      style={{
        cursor: clickable ? 'pointer' : 'not-allowed',
        opacity: clickable ? 1 : 0.5
      }}
    >
      <span className={styles.serviceTitle}>
        {service.name || t('Unknown')}{' '}
      </span>
      <br />
      <div className={styles.descriptionWrapper}>
        <span className={styles.title}>{t('Description:')} </span>
        {description ? (
          <>
            <span
              className={`${styles.serviceDescription} ${
                expanded ? styles.expanded : styles.collapsed
              }`}
            >
              {description}
            </span>
            {description.length > 50 && (
              <button
                type="button"
                className={styles.toggle}
                disabled={!clickable}
                onClick={(e) => {
                  e.stopPropagation()
                  e.preventDefault()
                  if (!clickable) return
                  setExpanded((prev) => !prev)
                }}
                onMouseDown={(e) => e.stopPropagation()}
              >
                {expanded ? t('Show less') : t('Show more')}
              </button>
            )}
          </>
        ) : (
          <span className={styles.serviceDescriptionPlaceholder}>
            {t('No description available.')}
          </span>
        )}
      </div>
      <span className={styles.title}>{t('State:')} </span>
      <span>{stateLabel}</span>
      <br />
      <div className={styles.typeRow}>
        <span className={styles.title}>{t('Type:')} </span>
        <span className={styles.access}>
          <ServiceTypeIcon type={service.type} className={styles.typeIcon} />
          {typeLabel}
        </span>
      </div>
      <span className={styles.title}>{t('Timeout:')} </span>
      <span>{timeoutLabel}</span>
      <br />
      <span className={styles.title}>{t('Price:')} </span>
      {accessDetails.type === 'fixed' ? (
        <>
          {accessDetails.price}{' '}
          <span className={styles.tokenSymbol}>
            {accessDetails.baseToken.symbol}
          </span>
        </>
      ) : (
        <span className={styles.free}>{t('free')}</span>
      )}
      <br />
      {disabledMessage && (
        <p className={styles.disabledMessage}>{disabledMessage}</p>
      )}
      <div
        className={`${styles.selectButtonWrapper} ${
          isHovered ? styles.visible : ''
        }`}
      >
        <button
          type="button"
          className={styles.selectButton}
          disabled={!clickable}
          style={{
            cursor: clickable ? 'pointer' : 'not-allowed'
          }}
        >
          {t('Select')}
        </button>
      </div>
    </div>
  )
}
