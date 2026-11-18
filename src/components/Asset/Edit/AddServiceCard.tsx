import { ReactElement } from 'react'
import styles from './AddServiceCard.module.css'
import { useI18n } from '@context/I18n'

export default function AddServiceCard({
  onClick
}: {
  onClick: () => void
}): ReactElement {
  const { t } = useI18n()
  return (
    <div onClick={onClick} className={styles.service}>
      <span className={styles.title}>{t('Add a new service')}</span>
    </div>
  )
}
