import * as Yup from 'yup'
import { getUserCustomParameterValidationSchema } from '../ConsumerParameters/_validation'
import { Option } from 'src/@types/ddo/Option'
import { translate } from '@utils/i18n'

export function getDownloadValidationSchema(
  parameters: Record<string, string | number | boolean | Option[]>[]
) {
  return Yup.object().shape({
    dataServiceParams: getUserCustomParameterValidationSchema(parameters),
    termsAndConditions: Yup.boolean()
      .required(translate('Required'))
      .isTrue(translate('Please agree to the Terms and Conditions.')),
    acceptPublishingLicense: Yup.boolean()
      .required(translate('Required'))
      .isTrue(translate('Please agree to the Publishing License.'))
  })
}
