import { msg, translate } from '@utils/i18n'

// Asset types as written in the DDO, shown inside sentences
// ("To use this {assetType}, …"). Values stay English in logic.
const ASSET_TYPE_LABELS: Record<string, string> = {
  dataset: msg('dataset'),
  algorithm: msg('algorithm')
}

/** The asset type for use inside a sentence, in the current language. */
export function assetTypeLabel(type?: string): string {
  const label = ASSET_TYPE_LABELS[type?.toLowerCase() || '']
  if (!label) return type || ''
  const translated = translate(label)
  // In English keep the type exactly as written in the DDO.
  return translated === label ? type : translated
}
