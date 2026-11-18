import * as Yup from 'yup'
import { isAddress } from 'ethers'
import { MAX_DECIMALS } from '@utils/constants'
import { getMaxDecimalsValidation } from '@utils/numbers'
import { getOriginalValue, testOptionalUrl } from '@utils/yup'
import { validationConsumerParameters } from '@shared/FormInput/InputElement/ConsumerParameters/_validation'
import { isS3File } from 'src/@types/S3File'
import {
  normalizeDockerImageReference,
  parseDockerImageReference
} from '@utils/docker'
import { msg, translate } from '@utils/i18n'

// Messages are functions so they are translated when the form validates,
// in the language chosen at that moment.

const validationRequestCredentials = {
  format: Yup.string().required(() => translate('Required')),
  type: Yup.string().required(() => translate('Required')),
  policies: Yup.array().of(
    Yup.object().shape({
      type: Yup.string(),
      name: Yup.string()
        .when('type', {
          is: 'staticPolicy',
          then: (shema) => shema.required(() => translate('Required'))
        })
        .when('type', {
          is: 'customUrlPolicy',
          then: (shema) => shema.required(() => translate('Required'))
        })
        .when('type', {
          is: 'customPolicy',
          then: (shema) =>
            shema
              .required(() => translate('Required'))
              .matches(/^[A-Za-z]+$/, () =>
                translate('Only letters A–Z are allowed')
              )
        }),
      args: Yup.array().when('type', {
        is: 'parameterizedPolicy',
        then: (shema) =>
          shema.of(Yup.string().required(() => translate('Required')))
      }),
      policy: Yup.string().when('type', {
        is: 'parameterizedPolicy',
        then: (shema) => shema.required(() => translate('Required'))
      }),
      policyUrl: Yup.string().when('type', {
        is: 'customUrlPolicy',
        then: (shema) =>
          shema
            .required(() => translate('Required'))
            .test(
              'isValidUrl',
              () => translate('Invalid URL format'),
              (value) => {
                if (!value) return false
                const trimmedValue = value.trim()
                if (
                  !trimmedValue.startsWith('http://') &&
                  !trimmedValue.startsWith('https://')
                ) {
                  return false
                }
                try {
                  const url = new URL(trimmedValue)
                  return url.protocol === 'http:' || url.protocol === 'https:'
                } catch {
                  return false
                }
              }
            )
      }),
      arguments: Yup.array()
        .when('type', {
          is: 'customUrlPolicy',
          then: (shema) =>
            shema.of(
              Yup.object().shape({
                name: Yup.string().required(() => translate('Required')),
                value: Yup.string().required(() => translate('Required'))
              })
            )
        })
        .when('type', {
          is: 'customPolicy',
          then: (shema) =>
            shema.of(
              Yup.object().shape({
                name: Yup.string().required(() => translate('Required')),
                value: Yup.string().required(() => translate('Required'))
              })
            )
        }),
      rules: Yup.array().when('type', {
        is: 'customPolicy',
        then: (shema) =>
          shema.of(
            Yup.object().shape({
              leftValue: Yup.string().required(() => translate('Required')),
              operator: Yup.string().required(() => translate('Required')),
              rightValue: Yup.string().required(() => translate('Required'))
            })
          )
      })
    })
  )
}

const validationVpPolicy = {
  type: Yup.string().required(() => translate('Required')),
  name: Yup.mixed().when('type', {
    is: 'staticVpPolicy',
    then: (shema) =>
      shema.test(
        'static-name',
        () => translate('Required'),
        (value) => {
          if (typeof value === 'string') return value.trim().length > 0
          if (
            value &&
            typeof value === 'object' &&
            typeof (value as any).policy === 'string'
          ) {
            return (value as any).policy.trim().length > 0
          }
          return false
        }
      )
  }),
  policy: Yup.string().when('type', {
    is: 'argumentVpPolicy',
    then: (shema) => shema.required(() => translate('Required'))
  }),
  args: Yup.string().when('type', {
    is: 'argumentVpPolicy',
    then: (shema) => shema.required(() => translate('Required'))
  }),
  url: Yup.string().when('type', {
    is: 'externalEvpForwardVpPolicy',
    then: (shema) =>
      shema.test(
        'isValidUrlOpt',
        () => translate('Invalid URL format'),
        (value) => {
          // Optional here to avoid transient invalid state; main enforcement occurs on credentials.externalEvpForwardUrl
          if (!value) return true
          const trimmedValue = value.trim()
          const pattern = /^https?:\/\/\S+$/i
          return pattern.test(trimmedValue)
        }
      )
  })
}

const validationCredentials = {
  requestCredentials: Yup.array().of(
    Yup.object().shape(validationRequestCredentials)
  ),
  vcPolicies: Yup.array().of(
    Yup.string().required(() => translate('Required'))
  ),
  vpPolicies: Yup.array().of(Yup.object().shape(validationVpPolicy)),
  allow: Yup.array().of(Yup.string()).nullable(),
  deny: Yup.array().of(Yup.string()).nullable(),
  allowInputValue: Yup.string().nullable(),
  externalEvpForwardUrl: Yup.string().test(
    'external-evp-url',
    () => translate('Invalid URL format'),
    function (value) {
      const vpPolicies = (this.parent as any)?.vpPolicies || []
      const hasExternal = vpPolicies.some(
        (p: any) => p?.type === 'externalEvpForwardVpPolicy'
      )
      if (!hasExternal) return true

      if (!value) return false
      const trimmedValue = value.trim()
      // Accept any http(s) URL format without strict parsing to avoid false negatives
      const pattern = /^https?:\/\/\S+$/i
      return pattern.test(trimmedValue)
    }
  )
}

export const metadataValidationSchema = Yup.object().shape({
  name: Yup.string()
    .min(4, (param) =>
      translate('Title must be at least {min} characters', { min: param.min })
    )
    .required(() => translate('Required')),
  description: Yup.string()
    .required(() => translate('Required'))
    .min(10, (param) =>
      translate('Description must be at least {min} characters', {
        min: param.min
      })
    ),
  copyrightHolder: Yup.string().nullable(),
  providedBy: testOptionalUrl(msg('Provided By must be a valid URL.')),
  links: Yup.array()
    .of(
      Yup.object().shape({
        key: Yup.string(),
        value: testOptionalUrl(msg('Each link must be a valid URL.'))
      })
    )
    .nullable(),
  tags: Yup.array<string[]>().nullable(),
  containerImage: Yup.string().when('type', {
    is: 'algorithm',
    then: Yup.string()
      .required(() => translate('Required'))
      .test('docker-image', function (value) {
        try {
          const parsedReference = parseDockerImageReference(value)
          return parsedReference.tag
            ? this.createError({
                message: translate(
                  'Enter the Docker tag in the separate tag field'
                )
              })
            : true
        } catch (error) {
          return this.createError({ message: translate(error.message) })
        }
      })
  }),
  containerTag: Yup.string().when('type', {
    is: 'algorithm',
    then: Yup.string()
      .required(() => translate('Required'))
      .test('docker-tag', function (value) {
        try {
          normalizeDockerImageReference(this.parent.containerImage, value)
          return true
        } catch (error) {
          return this.createError({ message: translate(error.message) })
        }
      })
  }),
  containerChecksum: Yup.string().when('type', {
    is: 'algorithm',
    then: Yup.string()
      .trim()
      .required(() => translate('Required'))
  }),
  containerEntrypoint: Yup.string().when('type', {
    is: 'algorithm',
    then: Yup.string()
      .trim()
      .required(() => translate('Required'))
  }),
  usesConsumerParameters: Yup.boolean(),
  consumerParameters: Yup.array().when('usesConsumerParameters', {
    is: true,
    then: Yup.array()
      .of(Yup.object().shape(validationConsumerParameters))
      .required(() => translate('Required')),
    otherwise: Yup.array()
      .nullable()
      .transform((value) => value || null)
  }),
  credentials: Yup.object().shape(validationCredentials),
  allow: Yup.array().of(Yup.string()).nullable(),
  deny: Yup.array().of(Yup.string()).nullable(),
  retireAsset: Yup.string(),
  useRemoteLicense: Yup.boolean(),
  licenseUrl: Yup.array().when('useRemoteLicense', {
    is: false,
    then: Yup.array().test('urlTest', (array, context) => {
      if (!array || !array[0]) {
        return context.createError({
          message: translate('Need a valid url')
        })
      }
      const { url, valid } = array[0] as {
        url: string
        type: 'url'
        valid: boolean
      }
      if (!url || url.length === 0) {
        return context.createError({
          message: translate('Need a valid url')
        })
      }
      // Only check valid flag if validation has been attempted (valid is not undefined)
      if (valid !== undefined && !valid) {
        return context.createError({
          message: translate('Need a valid url')
        })
      }
      return true
    })
  }),
  uploadedLicense: Yup.object().when('useRemoteLicense', {
    is: true,
    then: Yup.object().test('remoteTest', (license, context) => {
      if (!license) {
        return context.createError({
          message: translate('Need a license file')
        })
      }
      return true
    })
  }),
  additionalDdos: Yup.array()
    .of(
      Yup.object().shape({
        data: Yup.string().required(() => translate('Required')),
        type: Yup.string().required(() => translate('Required'))
      })
    )
    .nullable()
})

// `text` is the whole English message, marked with msg()
const noWhitespaceTest = (text: string) =>
  Yup.string().test(
    'no-whitespace',
    () => translate(text),
    (value) => {
      if (!value) return true
      return value === value.trim()
    }
  )

export const serviceValidationSchema = Yup.object().shape({
  name: Yup.string()
    .min(4, (param) =>
      translate('Name must be at least {min} characters', { min: param.min })
    )
    .required(() => translate('Required')),
  description: Yup.string()
    .required(() => translate('Required'))
    .min(10, (param) =>
      translate('Description must be at least {min} characters', {
        min: param.min
      })
    ),
  price: Yup.number()
    .required(() => translate('Required'))
    .min(1, () => translate('Price must be at least 1'))
    .max(1000000, (param: { max: number }) =>
      translate('Must be less than or equal to {max}', { max: param.max })
    )
    .test(
      'maxDigitsAfterDecimal',
      () =>
        translate('Must have maximum {count} decimal digits', {
          count: MAX_DECIMALS
        }),
      function (_value, ctx) {
        const rawValue = getOriginalValue(ctx, _value)
        if (rawValue === undefined || rawValue === null || rawValue === '') {
          return true
        }
        return getMaxDecimalsValidation(MAX_DECIMALS).test(String(rawValue))
      }
    ),
  files: Yup.array()
    .of(
      Yup.object().shape({
        url: Yup.string().nullable(),
        type: Yup.string().nullable(),
        valid: Yup.boolean().nullable(),
        s3Access: Yup.object().when('type', {
          is: 's3',
          then: Yup.object().shape({
            endpoint: noWhitespaceTest(
              msg('Endpoint cannot have leading or trailing spaces')
            )
              .nullable()
              .test(
                'endpoint-trim',
                () =>
                  translate('Endpoint cannot have leading or trailing spaces'),
                (value) => {
                  if (!value) return true
                  return value === value.trim()
                }
              ),
            region: Yup.string()
              .nullable()
              .test(
                'region-trim',
                () =>
                  translate('Region cannot have leading or trailing spaces'),
                (value) => {
                  if (!value) return true
                  return value === value.trim()
                }
              ),
            bucket: noWhitespaceTest(
              msg('Bucket name cannot have leading or trailing spaces')
            )
              .nullable()
              .test(
                'bucket-trim',
                () =>
                  translate(
                    'Bucket name cannot have leading or trailing spaces'
                  ),
                (value) => {
                  if (!value) return true
                  return value === value.trim()
                }
              ),
            objectKey: noWhitespaceTest(
              msg('Object key cannot have leading or trailing spaces')
            )
              .nullable()
              .test(
                'objectKey-trim',
                () =>
                  translate(
                    'Object key cannot have leading or trailing spaces'
                  ),
                (value) => {
                  if (!value) return true
                  return value === value.trim()
                }
              ),
            accessKeyId: noWhitespaceTest(
              msg('Access Key ID cannot have leading or trailing spaces')
            )
              .nullable()
              .test(
                'accessKeyId-trim',
                () =>
                  translate(
                    'Access Key ID cannot have leading or trailing spaces'
                  ),
                (value) => {
                  if (!value) return true
                  return value === value.trim()
                }
              ),
            secretAccessKey: noWhitespaceTest(
              msg('Secret Access Key cannot have leading or trailing spaces')
            )
              .nullable()
              .test(
                'secretAccessKey-trim',
                () =>
                  translate(
                    'Secret Access Key cannot have leading or trailing spaces'
                  ),
                (value) => {
                  if (!value) return true
                  return value === value.trim()
                }
              ),
            forcePathStyle: Yup.boolean().nullable()
          })
        })
      })
    )
    .test(
      'files-validation',
      () => translate('Please provide a valid file'),
      function (files) {
        const fileList = (files || []) as any[]
        const hasEncryptedFile = fileList.some(
          (file) =>
            (file?.type === 'hidden' || file?.isEncrypted) &&
            (!file?.url || file.url?.trim() === '')
        )

        if (hasEncryptedFile) {
          return true
        }
        if (fileList.length === 0) {
          return this.createError({
            message: translate('At least one file is required')
          })
        }

        for (let i = 0; i < fileList.length; i++) {
          const file = fileList[i]

          if (isS3File(file) && file.s3Access) {
            const {
              endpoint,
              region,
              bucket,
              objectKey,
              accessKeyId,
              secretAccessKey
            } = file.s3Access

            if (endpoint && endpoint !== endpoint.trim()) {
              return this.createError({
                message: translate(
                  'Endpoint cannot have leading or trailing spaces'
                ),
                path: `${this.path}[${i}].s3Access.endpoint`
              })
            }
            if (region && region !== region.trim()) {
              return this.createError({
                message: translate(
                  'Region cannot have leading or trailing spaces'
                ),
                path: `${this.path}[${i}].s3Access.region`
              })
            }
            if (bucket && bucket !== bucket.trim()) {
              return this.createError({
                message: translate(
                  'Bucket name cannot have leading or trailing spaces'
                ),
                path: `${this.path}[${i}].s3Access.bucket`
              })
            }
            if (objectKey && objectKey !== objectKey.trim()) {
              return this.createError({
                message: translate(
                  'Object key cannot have leading or trailing spaces'
                ),
                path: `${this.path}[${i}].s3Access.objectKey`
              })
            }
            if (accessKeyId && accessKeyId !== accessKeyId.trim()) {
              return this.createError({
                message: translate(
                  'Access Key ID cannot have leading or trailing spaces'
                ),
                path: `${this.path}[${i}].s3Access.accessKeyId`
              })
            }
            if (secretAccessKey && secretAccessKey !== secretAccessKey.trim()) {
              return this.createError({
                message: translate(
                  'Secret Access Key cannot have leading or trailing spaces'
                ),
                path: `${this.path}[${i}].s3Access.secretAccessKey`
              })
            }
          }
        }

        const hasValidFile = fileList.some(
          (file) => file?.url?.trim() && file.valid !== false
        )
        return (
          hasValidFile ||
          this.createError({
            message: translate('Please provide a valid file URL')
          })
        )
      }
    ),
  timeout: Yup.string().required(() => translate('Required')),
  usesConsumerParameters: Yup.boolean(),
  consumerParameters: Yup.array().when('usesConsumerParameters', {
    is: true,
    then: Yup.array()
      .of(Yup.object().shape(validationConsumerParameters))
      .required(() => translate('Required')),
    otherwise: Yup.array()
      .nullable()
      .transform((value) => value || null)
  }),
  paymentCollector: Yup.string().test(
    'ValidAddress',
    () => translate('Must be a valid Ethereum Address.'),
    (value) => {
      return isAddress(value)
    }
  ),
  allowAllPublishedAlgorithms: Yup.string().nullable(),
  publisherTrustedAlgorithms: Yup.array().nullable(),
  publisherTrustedAlgorithmPublishers: Yup.string().nullable(),
  credentials: Yup.object().shape(validationCredentials)
})

export const newServiceValidationSchema = serviceValidationSchema.shape({
  price: Yup.number()
    .required(() => translate('Required'))
    .min(0, () => translate('Price must be at least 0'))
    .max(1000000, (param: { max: number }) =>
      translate('Must be less than or equal to {max}', { max: param.max })
    )
    .test(
      'maxDigitsAfterDecimal',
      () =>
        translate('Must have maximum {count} decimal digits', {
          count: MAX_DECIMALS
        }),
      function (_value, ctx) {
        const rawValue = getOriginalValue(ctx, _value)
        if (rawValue === undefined || rawValue === null || rawValue === '') {
          return true
        }
        return getMaxDecimalsValidation(MAX_DECIMALS).test(String(rawValue))
      }
    )
})
