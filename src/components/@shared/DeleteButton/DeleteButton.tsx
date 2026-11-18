import { ReactElement } from 'react'
import Button from '../atoms/Button'
import DeleteIcon from '@images/delete.svg'
import Loader from '../atoms/Loader'
import { useI18n } from '@context/I18n'
import styles from './DeleteButton.module.css'

interface DeleteButtonProps {
  onClick: () => void | Promise<void>
  disabled?: boolean
  className?: string
  loading?: boolean
  loadingText?: string
  text?: string
}

export default function DeleteButton({
  onClick,
  disabled = false,
  className = '',
  loading = false,
  loadingText,
  text
}: DeleteButtonProps): ReactElement {
  const { t } = useI18n()
  return (
    <Button
      type="button"
      style="ghost"
      onClick={onClick}
      disabled={disabled || loading}
      className={`${styles.deleteButton} ${className}`}
    >
      {loading ? (
        <span className={styles.loadingContent}>
          <Loader
            variant="primary"
            noMargin
            className={styles.loadingSpinner}
          />
          {loadingText ?? t('Deleting...')}
        </span>
      ) : (
        <>
          <DeleteIcon />
          {text ?? t('Delete')}
        </>
      )}
    </Button>
  )
}
