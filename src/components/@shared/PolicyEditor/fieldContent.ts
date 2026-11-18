import { getFieldContent } from '@utils/form'
import { msg } from '@utils/i18n'
import fields from './editor.json'

// Labels of editor.json shown by the policy editor, marked for the i18n
// checker. editor.json stays in English; the label is translated where shown.
export const POLICY_FIELD_LABELS = [
  msg('Type'),
  msg('Format'),
  msg('Policy'),
  msg('Issuer DID'),
  msg('Policy Name'),
  msg('Operator'),
  msg('Value'),
  msg('Policy URL'),
  msg('Static Policy')
]

/** editor.json field with its label translated by `t`. */
export function getPolicyFieldContent(
  fieldName: string,
  t: (text: string) => string
): FormFieldContent {
  const content = getFieldContent(fieldName, fields as FormFieldContent[])
  if (!content) return content
  const { label } = content
  return { ...content, label: t(label) }
}
