import { ReactElement } from 'react'
import styles from './index.module.css'
import CopyIconButton from '@shared/atoms/CopyIconButton'
import { useI18n } from '@context/I18n'

interface CopyProps {
  text: string
}

export default function Copy({ text }: CopyProps): ReactElement {
  const { t } = useI18n()
  return (
    <CopyIconButton
      text={text}
      copyTitle={t('Copy to clipboard')}
      copiedTitle={t('Copied!')}
      copyAriaLabel={t('Copy to clipboard')}
      copiedAriaLabel={t('Copied')}
      resetAfterMs={5000}
      renderStatus={(copied) =>
        copied ? <span className={styles.feedback}>{t('Copied!')}</span> : null
      }
    />
  )
}
