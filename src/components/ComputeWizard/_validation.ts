import * as Yup from 'yup'
import { FormComputeData } from './_types'
import { translate } from '@utils/i18n'

// Messages are functions so they are translated when validation runs.

const datasetArraySchema = Yup.array().of(Yup.mixed())

export const validationSchema: Yup.SchemaOf<FormComputeData> = Yup.object()
  .shape({
    flow: Yup.mixed<'dataset' | 'algorithm'>().oneOf(
      ['dataset', 'algorithm'],
      () => translate('Invalid flow')
    ),
    user: Yup.object().shape({
      stepCurrent: Yup.number().required(),
      accountId: Yup.string().required(),
      chainId: Yup.number().required()
    }),
    algorithm: Yup.mixed()
      .nullable()
      .when('flow', {
        is: 'algorithm',
        then: (schema) => schema.notRequired(),
        otherwise: (schema) =>
          schema.required(() => translate('Algorithm is required'))
      }),
    algorithms: Yup.mixed().nullable(),
    dataset: datasetArraySchema.nullable().when(['withoutDataset', 'flow'], {
      is: (withoutDataset: boolean, flow?: string) =>
        !withoutDataset && flow === 'algorithm',
      then: (schema) =>
        schema.min(1, () => translate('At least one dataset is required')),
      otherwise: (schema) => schema.notRequired()
    }),
    datasets: datasetArraySchema.nullable().when(['withoutDataset', 'flow'], {
      is: (withoutDataset: boolean, flow?: string) =>
        !withoutDataset && flow === 'algorithm',
      then: (schema) =>
        schema.min(1, () => translate('At least one dataset is required')),
      otherwise: (schema) => schema.notRequired()
    }),
    computeEnv: Yup.mixed()
      .nullable()
      .required(() => translate('Environment is required')),
    mode: Yup.mixed<'free' | 'paid'>().oneOf(['free', 'paid']).required(),
    cpu: Yup.number()
      .min(0)
      .required(() => translate('CPU is required')),
    gpu: Yup.number()
      .min(0)
      .required(() => translate('GPU is required')),
    ram: Yup.number()
      .min(0)
      .required(() => translate('RAM is required')),
    disk: Yup.number()
      .min(0)
      .required(() => translate('Disk is required')),
    jobDuration: Yup.number()
      .min(0)
      .required(() => translate('Job duration is required')),
    environmentData: Yup.string(),
    makeAvailable: Yup.boolean(),
    description: Yup.string(),
    termsAndConditions: Yup.boolean().oneOf([true], () =>
      translate('Terms and conditions must be accepted')
    ),
    acceptPublishingLicense: Yup.boolean().oneOf([true], () =>
      translate('Publishing license must be accepted')
    ),
    credentialsVerified: Yup.boolean().oneOf([true], () =>
      translate('Dataset & Algorithm credentials must be verified')
    ),
    isUserParameters: Yup.boolean(),
    userUpdatedParameters: Yup.mixed().nullable(),
    updatedGroupedUserParameters: Yup.mixed().nullable(),
    serviceSelected: Yup.boolean(),
    withoutDataset: Yup.boolean(),
    step1Completed: Yup.boolean(),
    step2Completed: Yup.boolean(),
    step3Completed: Yup.boolean(),
    step4Completed: Yup.boolean(),
    step5Completed: Yup.boolean(),
    step6Completed: Yup.boolean(),
    step7Completed: Yup.boolean(),
    dataServiceParams: Yup.mixed().nullable(),
    datasetServiceParams: Yup.mixed().nullable(),
    algoServiceParams: Yup.mixed().nullable(),
    algorithmServiceParams: Yup.mixed().nullable(),
    algoParams: Yup.mixed().nullable(),
    algorithmServices: Yup.array().of(
      Yup.object().shape({
        id: Yup.string().optional(),
        name: Yup.string().optional(),
        title: Yup.string().optional(),
        serviceDescription: Yup.string().optional(),
        type: Yup.string().optional(),
        duration: Yup.mixed().optional(),
        price: Yup.string().optional(),
        symbol: Yup.string().optional(),
        checked: Yup.boolean().optional()
      })
    ),
    algorithmDetails: Yup.object()
      .shape({
        id: Yup.string().required(),
        name: Yup.string().required(),
        price: Yup.string().required(),
        duration: Yup.string().required()
      })
      .nullable(),
    computeResources: Yup.object()
      .shape({
        price: Yup.string().required(),
        duration: Yup.string().required()
      })
      .nullable(),
    marketFees: Yup.object()
      .shape({
        dataset: Yup.string().required(),
        algorithm: Yup.string().required(),
        c2d: Yup.string().required()
      })
      .nullable(),
    totalPrice: Yup.string().nullable(),
    escrowFunds: Yup.string().required(),
    jobPrice: Yup.string().required(),
    baseToken: Yup.string().nullable(),
    queueWaitingEnabled: Yup.boolean(),
    queueMaxWaitTime: Yup.number()
      .nullable()
      .transform((value, originalValue) => {
        if (originalValue === '' || originalValue === null) return null
        return Number.isNaN(value) ? null : value
      })
      .when('queueWaitingEnabled', {
        is: true,
        then: (schema) =>
          schema
            .required(() => translate('Maximum waiting time is required'))
            .min(1, () => translate('Maximum waiting time must be at least 1')),
        otherwise: (schema) => schema.notRequired().nullable()
      }),
    queueMaxWaitTimeUnit: Yup.mixed<'seconds' | 'minutes' | 'hours'>()
      .oneOf(['seconds', 'minutes', 'hours'])
      .when('queueWaitingEnabled', {
        is: true,
        then: (schema) =>
          schema.required(() => translate('Waiting time unit is required')),
        otherwise: (schema) => schema.notRequired()
      }),
    dockerRegistryAuthRequired: Yup.boolean().required(),
    dockerRegistryUsername: Yup.string().when('dockerRegistryAuthRequired', {
      is: true,
      then: (schema) =>
        schema
          .trim()
          .required(() => translate('Registry username is required')),
      otherwise: (schema) => schema.notRequired()
    }),
    dockerRegistryPassword: Yup.string().when('dockerRegistryAuthRequired', {
      is: true,
      then: (schema) =>
        schema.required(() => translate('Registry password is required')),
      otherwise: (schema) => schema.notRequired()
    }),
    outputStorageEnabled: Yup.boolean(),
    outputStorage: Yup.mixed().nullable()
  })
  .required()
