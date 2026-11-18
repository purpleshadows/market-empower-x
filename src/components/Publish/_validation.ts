import { FileInfo } from '@oceanprotocol/lib'
import { MAX_DECIMALS } from '@utils/constants'
import { getMaxDecimalsValidation } from '@utils/numbers'
import * as Yup from 'yup'
import { getOriginalValue, testLinks, testOptionalUrl } from '@utils/yup'
import { validationConsumerParameters } from '@components/@shared/FormInput/InputElement/ConsumerParameters/_validation'
import { FormUrlFileInfo } from './_types'
import { additionalLicenseSourceOptions } from './_license'
import { isS3File } from 'src/@types/S3File'
import { normalizeDockerImageReference } from '@utils/docker'
import { msg, translate } from '@utils/i18n'

// Messages are functions so they are translated when validation runs (this
// schema is built once, at module load).
const required = () => translate('Required')
const needValidUrl = () => translate('Need a valid url')
const invalidUrlFormat = () => translate('Invalid URL format')
const fileMustBeValid = () => translate('File must be valid.')

// TODO: conditional validation
// e.g. when algo is selected, Docker image is required
// hint, hint: https://github.com/jquense/yup#mixedwhenkeys-string--arraystring-builder-object--value-schema-schema-schema

function getFirstUrlEntry(array: unknown): FormUrlFileInfo | undefined {
  if (!Array.isArray(array) || array.length === 0) return undefined

  const firstEntry = array[0]
  if (!firstEntry || typeof firstEntry !== 'object') return undefined

  const candidate = firstEntry as Record<string, unknown>
  if (typeof candidate.url !== 'string') return undefined
  if (candidate.type !== 'url') return undefined

  return {
    url: candidate.url,
    type: 'url',
    valid: typeof candidate.valid === 'boolean' ? candidate.valid : undefined
  }
}

function hasPolicyString(value: unknown): value is { policy: string } {
  if (!value || typeof value !== 'object') return false
  return typeof (value as Record<string, unknown>).policy === 'string'
}

type VpPolicyLike = { type?: string }

function getVpPolicies(parent: unknown): VpPolicyLike[] {
  if (!parent || typeof parent !== 'object') return []

  const { vpPolicies } = parent as { vpPolicies?: unknown }
  if (!Array.isArray(vpPolicies)) return []

  return vpPolicies.filter(
    (policy): policy is VpPolicyLike => !!policy && typeof policy === 'object'
  )
}

const noWhitespaceTest = (message: () => string) =>
  Yup.string().test('no-whitespace', message, (value) => {
    if (!value) return true
    return value === value.trim()
  })

const s3FileSchema = Yup.object().shape({
  type: Yup.string().oneOf(['s3']).required(),
  url: Yup.string().required(),
  valid: Yup.boolean().required().oneOf([true], fileMustBeValid),
  s3Access: Yup.object().shape({
    endpoint: noWhitespaceTest(() =>
      translate('Endpoint cannot have leading or trailing spaces')
    ).required(() => translate('Endpoint is required')),
    region: noWhitespaceTest(() =>
      translate('Region cannot have leading or trailing spaces')
    ).optional(),
    bucket: noWhitespaceTest(() =>
      translate('Bucket name cannot have leading or trailing spaces')
    ).required(() => translate('Bucket name is required')),
    objectKey: noWhitespaceTest(() =>
      translate('Object key cannot have leading or trailing spaces')
    ).required(() => translate('Object key is required')),
    accessKeyId: noWhitespaceTest(() =>
      translate('Access Key ID cannot have leading or trailing spaces')
    ).required(() => translate('Access Key ID is required')),
    secretAccessKey: noWhitespaceTest(() =>
      translate('Secret Access Key cannot have leading or trailing spaces')
    ).required(() => translate('Secret Access Key is required')),
    forcePathStyle: Yup.boolean().optional()
  })
})

const urlFileSchema = Yup.object().shape({
  url: testLinks(),
  valid: Yup.boolean().required().oneOf([true], fileMustBeValid)
})
const ftpFileSchema = Yup.object().shape({
  type: Yup.string().oneOf(['ftp']).required(),
  url: Yup.string()
    .required(() => translate('FTP URL is required'))
    .test(
      'ftp-protocol',
      () => translate('URL must start with ftp:// or ftps://'),
      (value) => {
        if (!value) return false
        return value.startsWith('ftp://') || value.startsWith('ftps://')
      }
    ),
  valid: Yup.boolean().required().oneOf([true], fileMustBeValid)
})

const fileSchema = Yup.mixed().test(
  'file-type',
  () => translate('Invalid file type'),
  function (value: any) {
    if (!value) return false

    if (isS3File(value)) {
      return s3FileSchema.isValidSync(value)
    }
    if (value.type === 'ftp') {
      return ftpFileSchema.isValidSync(value)
    }
    return urlFileSchema.isValidSync(value)
  }
)

const validationAdditionalLicenseFile = Yup.object().shape({
  name: Yup.string().trim().required(required),
  sourceType: Yup.string()
    .oneOf(additionalLicenseSourceOptions)
    .required(required),
  url: Yup.array().when('sourceType', {
    is: 'URL',
    then: Yup.array().test('urlTest', (array, context) => {
      const firstUrlEntry = getFirstUrlEntry(array)
      if (!firstUrlEntry) {
        return context.createError({ message: needValidUrl() })
      }

      const { url, valid } = firstUrlEntry
      if (!url || url.length === 0) {
        return context.createError({ message: needValidUrl() })
      }

      if (valid !== undefined && !valid) {
        return context.createError({
          message: translate('Need a valid url and click Validate')
        })
      }
      return true
    }),
    otherwise: Yup.array().nullable()
  }),
  uploadedDocument: Yup.object().when('sourceType', {
    is: 'Upload file',
    then: Yup.object().required(() => translate('Need a file')),
    otherwise: Yup.object().nullable()
  })
})

const validationMetadata = {
  type: Yup.string()
    .matches(/dataset|algorithm/g, { excludeEmptyString: true })
    .required(required),
  name: Yup.string()
    .min(4, (param) =>
      translate('Title must be at least {min} characters', { min: param.min })
    )
    .required(required),
  description: Yup.string()
    .min(10, (param) =>
      translate('Description must be at least {min} characters', {
        min: param.min
      })
    )
    .max(5000, (param) =>
      translate('Description must have maximum {max} characters', {
        max: param.max
      })
    )
    .required(required),
  descriptionLanguage: Yup.string(),
  descriptionDirection: Yup.string(),
  copyrightHolder: Yup.string().nullable(),
  // testOptionalUrl() translates its English message when validation runs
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
  dockerImage: Yup.string().when('type', {
    is: 'algorithm',
    then: Yup.string().required(required)
  }),
  dockerImageCustom: Yup.string().when(['type', 'dockerImage'], {
    is: (type: string, dockerImage: string) =>
      type === 'algorithm' && dockerImage === 'custom',
    then: Yup.string()
      .required(required)
      .test('docker-image-reference', function (value) {
        try {
          normalizeDockerImageReference(value, this.parent.dockerImageCustomTag)
          return true
        } catch (error) {
          // @utils/docker throws its messages already translated
          return this.createError({ message: error.message })
        }
      })
  }),
  dockerImageCustomTag: Yup.string().when(['type', 'dockerImage'], {
    is: (type: string, dockerImage: string) =>
      type === 'algorithm' && dockerImage === 'custom',
    then: Yup.string().required(() =>
      translate('Validate the custom Docker image to extract its tag')
    )
  }),
  dockerImageCustomChecksum: Yup.string().when('type', {
    is: 'algorithm',
    then: Yup.string().when('dockerImage', {
      is: 'custom',
      then: Yup.string().required(required)
    })
  }),
  dockerImageCustomEntrypoint: Yup.string().when('type', {
    is: 'algorithm',
    then: Yup.string().when('dockerImage', {
      is: 'custom',
      then: Yup.string().required(required)
    })
  }),
  termsAndConditions: Yup.boolean()
    .required(required)
    .isTrue(() => translate('Please agree to the Terms and Conditions.')),
  dataSubjectConsent: Yup.boolean().when('type', {
    is: 'dataset',
    then: Yup.boolean()
      .required(required)
      .isTrue(() => translate("Please confirm the data subject's consent."))
  }),
  usesConsumerParameters: Yup.boolean(),
  consumerParameters: Yup.array().when('type', {
    is: 'algorithm',
    then: Yup.array().when('usesConsumerParameters', {
      is: true,
      then: Yup.array()
        .of(Yup.object().shape(validationConsumerParameters))
        .required(required),
      otherwise: Yup.array()
        .nullable()
        .transform((value) => value || null)
    })
  }),
  useRemoteLicense: Yup.boolean(),
  licenseTypeSelection: Yup.string()
    .oneOf(['URL', 'Upload license file'])
    .required(required),
  licenseUrl: Yup.array().when('useRemoteLicense', {
    is: false,
    then: Yup.array().test('urlTest', (array, context) => {
      const firstUrlEntry = getFirstUrlEntry(array)
      if (!firstUrlEntry) {
        return context.createError({ message: needValidUrl() })
      }

      const { url, valid } = firstUrlEntry
      if (!url || url.length === 0) {
        return context.createError({ message: needValidUrl() })
      }
      // Only check valid flag if validation has been attempted (valid is not undefined)
      if (valid !== undefined && !valid) {
        return context.createError({ message: needValidUrl() })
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
  additionalLicenseFiles: Yup.array().of(validationAdditionalLicenseFile)
}

const validationRequestCredentials = {
  format: Yup.string().required(required),
  type: Yup.string().required(required),
  policies: Yup.array().of(
    Yup.object().shape({
      type: Yup.string(),
      name: Yup.string()
        .when('type', {
          is: 'staticPolicy',
          then: (schema) => schema.required(required)
        })
        .when('type', {
          is: 'customUrlPolicy',
          then: (schema) => schema.required(required)
        })
        .when('type', {
          is: 'customPolicy',
          then: (schema) =>
            schema
              .required(required)
              .matches(/^[A-Za-z]+$/, () =>
                translate('Only letters A–Z are allowed')
              )
        }),
      args: Yup.array().when('type', {
        is: 'parameterizedPolicy',
        then: (schema) => schema.of(Yup.string().required(required))
      }),
      policy: Yup.string().when('type', {
        is: 'parameterizedPolicy',
        then: (schema) => schema.required(required)
      }),
      policyUrl: Yup.string().when('type', {
        is: 'customUrlPolicy',
        then: (schema) =>
          schema
            .required(required)
            .test('isValidUrl', invalidUrlFormat, (value) => {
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
            })
      }),
      arguments: Yup.array()
        .when('type', {
          is: 'customUrlPolicy',
          then: (schema) =>
            schema.of(
              Yup.object().shape({
                name: Yup.string().required(required),
                value: Yup.string().required(required)
              })
            )
        })
        .when('type', {
          is: 'customPolicy',
          then: (schema) =>
            schema.of(
              Yup.object().shape({
                name: Yup.string().required(required),
                value: Yup.string().required(required)
              })
            )
        }),
      rules: Yup.array().when('type', {
        is: 'customPolicy',
        then: (schema) =>
          schema.of(
            Yup.object().shape({
              leftValue: Yup.string().required(required),
              operator: Yup.string().required(required),
              rightValue: Yup.string().required(required)
            })
          )
      })
    })
  )
}

const validationVpPolicy = {
  type: Yup.string().required(required),
  name: Yup.mixed().when('type', {
    is: 'staticVpPolicy',
    then: (schema) =>
      schema.test('static-name', required, (value) => {
        if (typeof value === 'string') return value.trim().length > 0
        if (hasPolicyString(value)) {
          return value.policy.trim().length > 0
        }
        return false
      })
  }),
  policy: Yup.string().when('type', {
    is: 'argumentVpPolicy',
    then: (schema) => schema.required(required)
  }),
  args: Yup.number().when('type', {
    is: 'argumentVpPolicy',
    then: (schema) => schema.required(required)
  }),
  url: Yup.string().when('type', {
    is: 'externalEvpForwardVpPolicy',
    then: (schema) =>
      schema.test('isValidUrlOpt', invalidUrlFormat, (value) => {
        if (!value) return true
        const trimmedValue = value.trim()
        const pattern = /^https?:\/\/\S+$/i
        return pattern.test(trimmedValue)
      })
  })
}

const validationCredentials = {
  requestCredentials: Yup.array().of(
    Yup.object().shape(validationRequestCredentials)
  ),
  vcPolicies: Yup.array().of(Yup.string().required(required)),
  vpPolicies: Yup.array().of(Yup.object().shape(validationVpPolicy)),
  allow: Yup.array().of(Yup.string()).nullable(),
  deny: Yup.array().of(Yup.string()).nullable(),
  externalEvpForwardUrl: Yup.string().test(
    'external-evp-url',
    invalidUrlFormat,
    function (value) {
      const vpPolicies = getVpPolicies(this.parent)
      const hasExternal = vpPolicies.some(
        (policy) => policy?.type === 'externalEvpForwardVpPolicy'
      )
      if (!hasExternal) return true

      if (!value) return false
      const trimmedValue = value.trim()
      const pattern = /^https?:\/\/\S+$/i
      return pattern.test(trimmedValue)
    }
  )
}

const validationService = {
  name: Yup.string().required(required),
  description: Yup.object().shape({
    value: Yup.string()
      .min(10, (param) =>
        translate('Service description must be at least {min} characters', {
          min: param.min
        })
      )
      .required(required)
  }),
  files: Yup.array().test(
    'files',
    () => translate('Enter a valid file and click Validate.'),
    function (value) {
      // A custom Docker image algorithm ships its code inside the image, so a
      // separate algorithm file is not required. Read the root form values via
      // the parent chain to check the metadata.
      const fromChain =
        (this as unknown as { from?: { value: unknown }[] }).from || []
      const root = fromChain
        .map((entry) => entry.value)
        .find(
          (candidate) =>
            candidate &&
            typeof candidate === 'object' &&
            'metadata' in candidate
        ) as { metadata?: { type?: string; dockerImage?: string } } | undefined
      const metadata = root?.metadata
      const isCustomImageAlgorithm =
        metadata?.type === 'algorithm' && metadata?.dockerImage === 'custom'
      if (isCustomImageAlgorithm) return true

      if (!Array.isArray(value) || value.length < 1) {
        return this.createError({
          message: translate('At least one file is required.')
        })
      }
      const allValid = value.every((file) => fileSchema.isValidSync(file))
      return (
        allValid ||
        this.createError({
          message: translate('Enter a valid file and click Validate.')
        })
      )
    }
  ),
  links: Yup.array<FileInfo[]>()
    .of(
      Yup.object().shape({
        url: testLinks(),
        valid: Yup.boolean()
        // valid: Yup.boolean().isTrue('File must be valid.')
      })
    )
    .nullable(),
  dataTokenOptions: Yup.object().shape({
    name: Yup.string(),
    symbol: Yup.string()
  }),
  timeout: Yup.string().required(required),
  access: Yup.string()
    .matches(/compute|access/g)
    .required(required),
  providerUrl: Yup.object().shape({
    //    url: Yup.string().url('Must be a valid URL.').required(required),
    valid: Yup.boolean()
      .isTrue()
      .required(() => translate('Valid Provider is required.')),
    custom: Yup.boolean()
  }),
  usesConsumerParameters: Yup.boolean(),
  consumerParameters: Yup.array().when('usesConsumerParameters', {
    is: true,
    then: Yup.array()
      .of(Yup.object().shape(validationConsumerParameters))
      .required(required),
    otherwise: Yup.array()
      .nullable()
      .transform((value) => value || null)
  }),
  credentials: Yup.object().shape(validationCredentials)
}

const validationPricing = {
  type: Yup.string()
    .matches(/fixed|free/g, { excludeEmptyString: true })
    .required(required),
  // https://github.com/jquense/yup#mixedwhenkeys-string--arraystring-builder-object--value-schema-schema-schema

  price: Yup.number()
    .min(1, (param: { min: number }) =>
      translate('Must be more or equal to {min}', { min: param.min })
    )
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
    .required(required)
}

// TODO: make Yup.SchemaOf<FormPublishData> work, requires conditional validation
// of all the custom docker image stuff.
// export const validationSchema: Yup.SchemaOf<FormPublishData> =
export const validationSchema: Yup.AnyObjectSchema = Yup.object().shape({
  user: Yup.object().shape({
    stepCurrent: Yup.number(),
    chainId: Yup.number().required(required),
    accountId: Yup.string().required(required)
  }),
  metadata: Yup.object().shape(validationMetadata),
  services: Yup.array().of(Yup.object().shape(validationService)),
  pricing: Yup.object().shape(validationPricing),
  additionalDdos: Yup.array()
    .of(
      Yup.object().shape({
        data: Yup.string().required(required),
        type: Yup.string().required(required)
      })
    )
    .nullable(),
  credentials: Yup.object().shape(validationCredentials)
})
