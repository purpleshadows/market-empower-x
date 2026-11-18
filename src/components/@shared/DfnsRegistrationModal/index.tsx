import { FormEvent, ReactElement } from 'react'
import Modal from '@shared/atoms/Modal'
import Button from '@shared/atoms/Button'
import { useI18n } from '@context/I18n'
import styles from './index.module.css'

interface DfnsRegistrationModalProps {
  isOpen: boolean
  registrationCode: string
  isConnecting?: boolean
  onChange: (value: string) => void
  onSubmit: () => void
  onClose: () => void
}

export default function DfnsRegistrationModal({
  isOpen,
  registrationCode,
  isConnecting = false,
  onChange,
  onSubmit,
  onClose
}: DfnsRegistrationModalProps): ReactElement {
  const { t } = useI18n()
  if (!isOpen) return null

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (!registrationCode.trim()) return
    onSubmit()
  }

  return (
    <Modal
      title={t('Enter registration code')}
      isOpen
      onToggleModal={onClose}
      shouldCloseOnOverlayClick
    >
      <form className={styles.form} onSubmit={handleSubmit}>
        <p className={styles.description}>
          {t('Use the Dfns registration code for this account.')}
        </p>
        <label className={styles.label} htmlFor="dfns-registration-code">
          {t('Registration code')}
        </label>
        <input
          id="dfns-registration-code"
          className={styles.input}
          value={registrationCode}
          onChange={(event) => onChange(event.target.value)}
          autoComplete="one-time-code"
          autoFocus
        />
        <div className={styles.actions}>
          <Button type="button" style="text" onClick={onClose}>
            {t('Cancel')}
          </Button>
          <Button
            type="submit"
            style="primary"
            disabled={!registrationCode.trim() || isConnecting}
          >
            {isConnecting ? t('Connecting…') : t('Continue')}
          </Button>
        </div>
      </form>
    </Modal>
  )
}
