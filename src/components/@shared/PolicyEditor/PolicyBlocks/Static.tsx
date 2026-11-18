import { ReactElement } from 'react'
import { Field } from 'formik'
import Input from '../../FormInput'
import styles from './Block.module.css'
import { getPolicyFieldContent } from '../fieldContent'
import { useI18n } from '@context/I18n'
import DeleteButton from '../../DeleteButton/DeleteButton'
import InputGroup from '../../FormInput/InputGroup'

interface StaticPolicyBlockProps {
  name: string
  index: number
  innerIndex?: number
  onDelete: () => void
  readOnly?: boolean
}

export default function StaticPolicyBlock({
  name,
  index,
  innerIndex,
  onDelete,
  readOnly = false
}: StaticPolicyBlockProps): ReactElement {
  const { t } = useI18n()
  const fieldName =
    innerIndex !== undefined
      ? `${name}.requestCredentials[${index}].policies[${innerIndex}].name`
      : `${name}.vcPolicies[${index}]`

  return (
    <div className={styles.block}>
      <InputGroup>
        <Field
          {...getPolicyFieldContent('staticPolicy', t)}
          component={Input}
          name={fieldName}
          readOnly={readOnly}
          className={styles.policyInput}
          selectStyle="default"
        />
        <DeleteButton onClick={onDelete} disabled={readOnly} />
      </InputGroup>
    </div>
  )
}
