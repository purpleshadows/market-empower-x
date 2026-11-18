import { getRuntimeConfig } from '@utils/runtimeConfig'
import { translate } from '@utils/i18n'

const DEFAULT_MAX_LICENSE_FILE_SIZE_KB = 700

export const getMaxLicenseFileSizeKB = (): number => {
  const rawValue = getRuntimeConfig().NEXT_PUBLIC_MAX_LICENSE_FILE_SIZE_KB
  const parsedValue = Number.parseInt(rawValue || '', 10)

  return Number.isFinite(parsedValue) && parsedValue > 0
    ? parsedValue
    : DEFAULT_MAX_LICENSE_FILE_SIZE_KB
}

export const FILE_UPLOAD_CONFIG = {
  get MAX_LICENSE_FILE_SIZE_KB() {
    return getMaxLicenseFileSizeKB()
  },

  ALLOWED_FILE_TYPES: [
    '.pdf',
    '.txt',
    '.doc',
    '.docx',
    '.md',
    '.rtf',
    '.odt',
    '.xls',
    '.xlsx',
    '.csv',
    '.json',
    '.xml',
    '.zip',
    '.tar',
    '.gz',
    '.mp3',
    '.wav',
    '.ogg',
    '.flac',
    '.mp4',
    '.avi',
    '.mov',
    '.wmv',
    '.mkv',
    '.jpg',
    '.jpeg',
    '.png',
    '.gif',
    '.bmp',
    '.svg',
    '.webp',
    '.tiff',
    '.ico'
  ],
  UPLOAD_TIMEOUT_MS: 60000,
  MAX_FILE_NAME_LENGTH: 255
} as const

export const getMaxFileSizeBytes = (): number => {
  return getMaxLicenseFileSizeKB() * 1024
}

export const getFormattedMaxFileSize = (): string => {
  const sizeKB = getMaxLicenseFileSizeKB()
  if (sizeKB >= 1024) {
    return `${(sizeKB / 1024).toFixed(1)} MB`
  }
  return `${sizeKB} KB`
}

export const getFileSizeErrorMessage = (): string => {
  const maxSize = getFormattedMaxFileSize()
  return translate(
    'File size exceeds {size} limit. Please upload a smaller file.',
    { size: maxSize }
  )
}
