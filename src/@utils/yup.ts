import { isCID } from '@utils/ipfs'
import isUrl from 'is-url-superb'
import * as Yup from 'yup'
import { isAddress } from 'ethers'
import { isGoogleUrl, isValidWebUrl } from './url/index'
import { msg, translate } from './i18n'

export type YupTestContext = Yup.TestContext<Record<string, unknown>>

export function getOriginalValue(
  ctx: YupTestContext,
  fallback: unknown
): unknown {
  const opts = ctx.options as unknown
  if (opts && typeof opts === 'object' && 'originalValue' in opts) {
    return (opts as { originalValue?: unknown }).originalValue
  }
  return fallback
}

// Optional URL field validation, reused by the metadata `providedBy` and
// `links` value fields. Empty passes; scheme-less hosts are accepted.
// The message is English; it is translated when the error is shown.
export function testOptionalUrl(message = msg('Must be a valid URL.')) {
  return Yup.string().test(
    'optional-url',
    () => translate(message),
    (value) => isValidWebUrl(value)
  )
}

export function testLinks(_isEdit?: boolean) {
  return Yup.string().test((value, context) => {
    const { type } = context.parent
    let validField
    let errorMessage

    switch (type) {
      // we allow submit if the type input is hidden as will be ignore
      case 'hidden':
        validField = true
        break
      case 'url':
      case 'graphql':
        validField = isUrl(value?.toString() || '')
        // if we're in publish, the field must be valid
        if (!validField) {
          validField = false
          errorMessage = translate('Must be a valid url.')
        }
        // we allow submit on empty sample field
        if (
          !value?.toString() &&
          (context.path === 'links[0].url' ||
            context.path === 'services[0].links[0].url')
        ) {
          validField = true
        }
        // if the url has google drive, we need to block the user from submit
        if (isGoogleUrl(value?.toString())) {
          validField = false
          errorMessage = translate(
            'Google Drive is not a supported hosting service. Please use an alternative.'
          )
        }
        break
      case 'ipfs':
        validField = isCID(value?.toString())
        errorMessage = !value?.toString()
          ? translate('CID required.')
          : translate('CID not valid.')
        break
      case 'arweave':
        validField = value && !value?.toString().includes('http')
        errorMessage = !value?.toString()
          ? translate('Transaction ID required.')
          : translate('Transaction ID not valid.')
        break
      case 'smartcontract':
        validField = isAddress(value?.toString())
        errorMessage = !value?.toString()
          ? translate('Address required.')
          : translate('Address not valid.')
        break
    }

    if (!validField) {
      return context.createError({
        message: errorMessage
      })
    }

    return true
  })
}
