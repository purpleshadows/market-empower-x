import { ReactElement } from 'react'
import Tooltip from '@shared/atoms/Tooltip'
import ServiceTypeIcon from '@shared/ServiceTypeIcon'
import { Service } from 'src/@types/ddo/Service'
import styles from './ServiceTypeIcons.module.css'
import { useI18n } from '@context/I18n'
import { msg } from '@utils/i18n'

function getServiceTypesLabel(hasDownload: boolean, hasCompute: boolean) {
  if (hasDownload && hasCompute) return msg('Access and compute services')
  if (hasDownload) return msg('Access service')
  return msg('Compute service')
}

export function ServiceTypeIcons({
  services,
  hideEmpty,
  className
}: {
  services?: Service[]
  hideEmpty?: boolean
  className?: string
}): ReactElement {
  const { t } = useI18n()
  const hasDownload = services?.some((service) => service.type === 'access')
  const hasCompute = services?.some((service) => service.type === 'compute')

  if (!hasDownload && !hasCompute) {
    return hideEmpty ? null : <span className={styles.empty}>-</span>
  }

  return (
    <div
      className={[styles.serviceTypes, className].filter(Boolean).join(' ')}
      role="img"
      aria-label={t(getServiceTypesLabel(hasDownload, hasCompute))}
    >
      {hasDownload && (
        <ServiceTypeIcon type="access" className={styles.serviceIcon} />
      )}
      {hasCompute && (
        <ServiceTypeIcon type="compute" className={styles.serviceIcon} />
      )}
    </div>
  )
}

export function ServicesColumnHeader(): ReactElement {
  const { t } = useI18n()
  return (
    <span className={styles.servicesHeader}>
      {t('Services')}
      <Tooltip
        placement="top"
        content={
          <div className={styles.serviceLegend}>
            <span className={styles.serviceLegendRow}>
              <ServiceTypeIcon
                type="access"
                className={styles.serviceIcon}
                ariaHidden={false}
              />
              {t('Has services of type access')}
            </span>
            <span className={styles.serviceLegendRow}>
              <ServiceTypeIcon
                type="compute"
                className={styles.serviceIcon}
                ariaHidden={false}
              />
              {t('Has services of type compute')}
            </span>
          </div>
        }
      />
    </span>
  )
}
