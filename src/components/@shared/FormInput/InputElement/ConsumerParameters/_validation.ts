import { FormConsumerParameter } from '@components/Publish/_types'
import * as Yup from 'yup'
import { SchemaLike } from 'yup/lib/types'
import { paramTypes } from '.'
import { msg, translate } from '@utils/i18n'

// Messages are built when validation runs, so they follow the current language.

export const validationConsumerParameters: {
  [key in keyof FormConsumerParameter]: SchemaLike
} = {
  name: Yup.string()
    // .test('unique', 'Parameter names must be unique', (name, context) => {
    //   const [parentFormObj, nextParentFormObj] = (
    //     context as TestContextExtended
    //   ).from

    //   if (
    //     !nextParentFormObj?.value?.consumerParameters ||
    //     nextParentFormObj.value.consumerParameters.length === 1
    //   )
    //     return true

    //   const { consumerParameters } = nextParentFormObj.value
    //   const occasions = consumerParameters.filter(
    //     (params) => params.name === name
    //   )
    //   return occasions.length === 1
    // })
    .min(1, (param) =>
      translate('Name must be at least {min} characters', { min: param.min })
    )
    .max(50, (param) =>
      translate('Name must have maximum {max} characters', { max: param.max })
    )
    .required('Required'),
  type: Yup.string().oneOf(paramTypes).required('Required'),
  description: Yup.string()
    .min(1, (param) =>
      translate('Description must be at least {min} characters', {
        min: param.min
      })
    )
    .max(500, (param) =>
      translate('Description must have maximum {max} characters', {
        max: param.max
      })
    )
    .required('Required'),
  label: Yup.string()
    .min(1, (param) =>
      translate('Label must be at least {min} characters', { min: param.min })
    )
    .max(50, (param) =>
      translate('Label must have maximum {max} characters', { max: param.max })
    )
    .required('Required'),
  required: Yup.string().oneOf(['optional', 'required']).required('Required'),
  default: Yup.mixed().required('Required'),
  options: Yup.array().when('type', {
    is: 'select',
    then: Yup.array()
      .of(Yup.object())
      .min(2, msg('At least two options are required'))
      .required('Required'),
    otherwise: Yup.array()
  })
}
