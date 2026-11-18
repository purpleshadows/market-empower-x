import { useUserPreferences } from '@context/UserPreferences'
import { ReactElement } from 'react'
import Alert from '../atoms/Alert'
import { useI18n } from '@context/I18n'
import styles from './index.module.css'

export default function ExternalContentWarning(): ReactElement {
  const { setAllowExternalContent } = useUserPreferences()
  const { t } = useI18n()

  return (
    <div className={styles.externalContentAlertContainer}>
      <Alert
        state="warning"
        title={t('External content not allowed')}
        text={t(
          'The asset description may include content from external sources. Do you want to allow it?'
        )}
        action={{
          name: t('Allow'),
          style: 'primary',
          handleAction: () => setAllowExternalContent(true)
        }}
      />
    </div>
  )
}
