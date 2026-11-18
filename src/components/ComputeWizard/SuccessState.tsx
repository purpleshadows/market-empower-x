import { ReactElement } from 'react'
import SuccessConfetti from '@shared/SuccessConfetti'
import Button from '@shared/atoms/Button'
import styles from './index.module.css'
import { CopyToClipboard } from '@shared/CopyToClipboard'
import { useI18n } from '@context/I18n'

interface SuccessStateProps {
  jobId?: string
  onContinue: () => void
  containerClassName?: string
  detailsClassName?: string
  jobIdContainerClassName?: string
  buttonClassName?: string
}

export default function SuccessState({
  jobId,
  onContinue,
  containerClassName,
  detailsClassName,
  jobIdContainerClassName,
  buttonClassName
}: SuccessStateProps): ReactElement {
  const { t } = useI18n()
  return (
    <div className={containerClassName}>
      <SuccessConfetti success={t('Job Started Successfully!')} />
      <div className={detailsClassName}>
        <h3>{t('Compute Job Started!')}</h3>
        <p>{t('Your compute job is now running and processing your data.')}</p>
        {jobId && jobId !== 'N/A' && (
          <div className={jobIdContainerClassName}>
            <div className={styles.jobIdRow}>
              <strong>{t('Job ID:')}</strong>
              <CopyToClipboard
                value={jobId}
                truncate={8}
                className={styles.jobIdCopy}
                textClassName={styles.jobIdValue}
                showCopyButton
                copyButtonLabel={t('Copy')}
              />
            </div>
          </div>
        )}
        <p>
          {t(
            'You can monitor the progress in your profile or on the asset page.'
          )}
        </p>
        <p>{t('Please close this wizard to continue.')}</p>
        <Button
          style="gradient"
          className={buttonClassName}
          onClick={onContinue}
        >
          {t('Continue')}
        </Button>
      </div>
    </div>
  )
}
