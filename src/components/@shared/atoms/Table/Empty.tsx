import { markdownToHtml } from '@utils/markdown'
import { ReactElement, ReactNode } from 'react'
import styles from './Empty.module.css'
import { useI18n } from '@context/I18n'

export default function Empty({
  message
}: {
  message?: string | ReactNode
}): ReactElement {
  const { t } = useI18n()
  if (typeof message === 'string') {
    return (
      <div
        className={styles.empty}
        dangerouslySetInnerHTML={{
          __html: message ? markdownToHtml(message) : t('No results found')
        }}
      />
    )
  }

  return <div className={styles.empty}>{message || t('No results found')}</div>
}
