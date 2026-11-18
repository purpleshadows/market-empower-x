import { translate } from '@utils/i18n'

// Step texts shown in the buy button's loader while ordering. Translated when
// called (that is, when the step is shown); ButtonBuy recognises the
// 'Ordering asset' step in English or translated.
// TODO: can be better
export function getOrderFeedback(
  baseTokenSymbol: string,
  datatokenSymbol: string
): { [key in number]: string } {
  return {
    0: translate('Approving and buying one {symbol}', {
      symbol: datatokenSymbol
    }),
    1: translate('Ordering asset'),
    2: translate('Approving {symbol} and ordering asset', {
      symbol: baseTokenSymbol
    }),
    3: translate('Generating signature to access download url')
  }
}

export function getComputeFeedback(
  baseTokenSymbol?: string,
  datatokenSymbol?: string,
  assetType?: string
): { [key in number]: string } {
  return {
    0: `Setting price and fees for ${assetType}`,
    1: `Approving ${datatokenSymbol} and ordering ${assetType} `,
    2: `Approving ${baseTokenSymbol} and ordering ${assetType}`,
    3: `Ordering ${assetType}`,
    4: 'Generating signature. Starting compute job ...'
  }
}
