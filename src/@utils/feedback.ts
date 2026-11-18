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
  // 'dataset' / 'algorithm' from the DDO, shown in the current language.
  const type = assetType ? translate(assetType) : assetType
  return {
    0: translate('Setting price and fees for {assetType}', {
      assetType: type
    }),
    1: translate('Approving {symbol} and ordering {assetType}', {
      symbol: datatokenSymbol,
      assetType: type
    }),
    2: translate('Approving {symbol} and ordering {assetType}', {
      symbol: baseTokenSymbol,
      assetType: type
    }),
    3: translate('Ordering {assetType}', { assetType: type }),
    4: translate('Generating signature. Starting compute job ...')
  }
}
