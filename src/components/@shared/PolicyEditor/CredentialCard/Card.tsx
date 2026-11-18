import { ReactElement } from 'react'
import { Field } from 'formik'
import Input from '../../FormInput'
import styles from './Card.module.css'
import { getPolicyFieldContent } from '../fieldContent'
import { useI18n } from '@context/I18n'
import DeleteButton from '../../DeleteButton/DeleteButton'

interface CredentialCardProps {
  index: number
  name: string
  onDelete: () => void
  children?: React.ReactNode
}

export default function CredentialCard({
  index,
  name,
  onDelete,
  children
}: CredentialCardProps): ReactElement {
  const { t } = useI18n()
  return (
    <div className={styles.card}>
      <div className={styles.header}>
        <h3 className={styles.title}>
          {t('Credential request #{number}', { number: index + 1 })}
        </h3>
      </div>

      <div className={styles.typeFormatRow}>
        <Field
          {...getPolicyFieldContent('type', t)}
          component={Input}
          name={`${name}.requestCredentials[${index}].type`}
          className={styles.typeFormatInput}
        />
        <Field
          {...getPolicyFieldContent('format', t)}
          component={Input}
          name={`${name}.requestCredentials[${index}].format`}
          className={styles.typeFormatInput}
        />
        <DeleteButton onClick={onDelete} />
      </div>

      {children}
    </div>
  )
}
