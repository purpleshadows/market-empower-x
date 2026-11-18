import { msg, translate } from '@utils/i18n'

// assetStateToString() returns identifiers ('EndOfLife', …) that are also
// compared in logic, so they stay English; this gives the text to show.
const STATE_LABELS: Record<string, string> = {
  Active: msg('Active'),
  EndOfLife: msg('EndOfLife'),
  Deprecated: msg('Deprecated'),
  RevokedByPublisher: msg('RevokedByPublisher'),
  OrderingIsTemporaryDisabled: msg('OrderingIsTemporaryDisabled'),
  Unlisted: msg('Unlisted')
}

/** Asset state identifier shown in the current language. */
export function assetStateLabel(state?: string): string {
  if (!state) return state
  const label = STATE_LABELS[state]
  return label ? translate(label) : state
}
