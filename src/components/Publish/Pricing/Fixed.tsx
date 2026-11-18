import { ReactElement } from 'react'
import Price from './Price'
import styles from './Fixed.module.css'
import Alert from '@shared/atoms/Alert'
import { useI18n } from '@context/I18n'

export default function Fixed({
  approvedBaseTokens,
  content
}: {
  approvedBaseTokens: TokenInfo[]
  content: any
}): ReactElement {
  const { t } = useI18n()
  return (
    <div className={styles.container}>
      <Alert>{content.info}</Alert>

      <div className={styles.priceContainer}>
        <h4 className={styles.title}>{t('Price')}</h4>
        <Price approvedBaseTokens={approvedBaseTokens} />
      </div>
    </div>
  )
}
