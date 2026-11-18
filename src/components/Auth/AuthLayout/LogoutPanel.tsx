import Loader from '@shared/atoms/Loader'
import { useI18n } from '@context/I18n'
import { authLogoutCopy } from '../constants'
import styles from './LogoutPanel.module.css'

export default function LogoutPanel() {
  const { t } = useI18n()
  return (
    <div className={styles.panel}>
      <div className={styles.header}>
        <h2 className={styles.title}>{t(authLogoutCopy.title)}</h2>
        <p className={styles.subtitle}>{t(authLogoutCopy.subtitle)}</p>
      </div>

      <div className={styles.loaderWrap}>
        <Loader variant="primary" noMargin className={styles.loader} />
      </div>

      <p className={styles.waiting}>{t(authLogoutCopy.waiting)}</p>
    </div>
  )
}
