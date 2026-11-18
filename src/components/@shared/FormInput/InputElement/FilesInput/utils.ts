import { translate } from '@utils/i18n'

// Display text: called while rendering, so translate() follows the language.
export function prettySize(
  bytes: number,
  separator = ' ',
  postFix = ''
): string {
  if (bytes === 0) return translate('0 Bytes')
  if (!bytes) return translate('n/a')

  const sizes = [translate('Bytes'), 'KB', 'MB', 'GB', 'TB']
  const i = Math.min(
    Math.floor(Math.log(bytes) / Math.log(1024)),
    sizes.length - 1
  )
  return `${(bytes / 1024 ** i).toFixed(i ? 1 : 0)}${separator}${
    sizes[i]
  }${postFix}`
}
