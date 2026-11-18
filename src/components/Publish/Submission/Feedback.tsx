import { useFormikContext } from 'formik'
import { ReactElement } from 'react'
import { FormPublishData } from '../_types'
import styles from './Feedback.module.css'
import TransactionCount from './TransactionCount'
import { useI18n } from '@context/I18n'

export function Feedback(): ReactElement {
  const { t } = useI18n()
  const { values } = useFormikContext<FormPublishData>()

  const items = Object.entries(values.feedback).map(([, value], index) => (
    <li key={index} className={styles[value.status]}>
      {/* name and description come from content/publish/feedback.json */}
      <h3 className={styles.title}>{t(value.name)}</h3>
      <div className={styles.txs}>
        {value.txCount > 0 && (
          <TransactionCount
            txCount={value.txCount}
            chainId={values.user.chainId}
            txHash={value.txHash}
          />
        )}
      </div>
      <p className={styles.description}>{t(value.description)}</p>
      {value.errorMessage && (
        <span title={value.errorMessage} className={styles.errorMessage}>
          {value.errorMessage}
        </span>
      )}
    </li>
  ))

  return <ol className={styles.feedback}>{items}</ol>
}
