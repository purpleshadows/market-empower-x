import { ReactElement } from 'react'
import Loader from '@shared/atoms/Loader'
import { useI18n } from '@context/I18n'
import styles from './LoaderOverlay.module.css'

interface LoaderOverlayProps {
  visible: boolean
  message?: string
}

export default function LoaderOverlay({
  visible,
  message
}: LoaderOverlayProps): ReactElement {
  const { t } = useI18n()
  return (
    <div
      className={`${styles.overlay} ${visible ? styles.visible : ''}`}
      aria-busy={visible}
    >
      {visible && <Loader message={message || t('Loading...')} />}
    </div>
  )
}
