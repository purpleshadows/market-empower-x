import { ReactElement } from 'react'
import Loader from '@shared/atoms/Loader'
import { useI18n } from '@context/I18n'

interface LoadingStateProps {
  containerClassName: string
  message?: string
}

export function LoadingState({
  containerClassName,
  message
}: LoadingStateProps): ReactElement {
  const { t } = useI18n()
  return (
    <div className={containerClassName}>
      <Loader message={message ?? t('Loading compute wizard...')} />
    </div>
  )
}

interface ErrorStateProps {
  containerClassName: string
  errorClassName: string
  title?: string
  message?: string
}

export function ErrorState({
  containerClassName,
  errorClassName,
  title,
  message
}: ErrorStateProps): ReactElement {
  const { t } = useI18n()
  return (
    <div className={containerClassName}>
      <h2>{title ?? t('Error')}</h2>
      <p className={errorClassName}>{message ?? t('Something went wrong.')}</p>
    </div>
  )
}
