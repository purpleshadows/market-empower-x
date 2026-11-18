import { FormEvent, ReactElement } from 'react'
import Button from '../../../@shared/atoms/Button'
import styles from './index.module.css'
import Loader from '../../../@shared/atoms/Loader'
import Download2SVG from '@images/download2.svg'
import { useI18n } from '@context/I18n'
import { translate } from '@utils/i18n'
import { assetTypeLabel } from '../assetTypeLabel'
import { formatDurationLabel } from '@utils/ddo'

// Step text set by getOrderFeedback() (@utils/feedback) while ordering.
const ORDERING_STEP = 'Ordering asset'

export interface ButtonBuyProps {
  action: 'download' | 'compute'
  disabled: boolean
  hasPreviousOrder: boolean
  hasDatatoken: boolean
  btSymbol: string
  dtSymbol: string
  dtBalance: string
  assetType: string
  assetTimeout: string
  isConsumable: boolean
  consumableFeedback: string
  hasPreviousOrderSelectedComputeAsset?: boolean
  hasDatatokenSelectedComputeAsset?: boolean
  dtSymbolSelectedComputeAsset?: string
  dtBalanceSelectedComputeAsset?: string
  selectedComputeAssetType?: string
  isBalanceSufficient: boolean
  isLoading?: boolean
  onClick?: (e: FormEvent<HTMLButtonElement>) => void
  stepText?: string
  type?: 'submit' | 'button'
  priceType?: string
  algorithmPriceType?: string
  isAlgorithmConsumable?: boolean
  isSupportedOceanNetwork?: boolean
  isAccountConnected?: boolean
  hasProviderFee?: boolean
  retry?: boolean
  computeWizard?: boolean
  insufficientSymbol?: string | null
}

function getConsumeHelpText(
  btSymbol: string,
  dtBalance: string,
  dtSymbol: string,
  hasDatatoken: boolean,
  hasPreviousOrder: boolean,
  assetType: string,
  isConsumable: boolean,
  isBalanceSufficient: boolean,
  consumableFeedback: string,
  isSupportedOceanNetwork: boolean,
  isAccountConnected: boolean,
  priceType: string,
  insufficientSymbol: string
) {
  const text =
    isConsumable === false
      ? consumableFeedback
      : hasPreviousOrder && isAccountConnected && isSupportedOceanNetwork
      ? ''
      : hasDatatoken
      ? translate(
          'You own {balance} {symbol} allowing you to use this dataset by spending 1 {symbol}, but without paying {baseSymbol} again.',
          { balance: dtBalance, symbol: dtSymbol, baseSymbol: btSymbol }
        )
      : isBalanceSufficient === false
      ? translate(
          'You do not have enough {symbol} token in your wallet to purchase this asset.',
          { symbol: insufficientSymbol }
        )
      : priceType === 'free'
      ? ''
      : translate(
          'To use this {assetType}, you will buy 1 {symbol} and immediately send it back to the publisher.',
          { assetType: assetTypeLabel(assetType), symbol: dtSymbol }
        )
  return text
}

function getAlgoHelpText(
  dtSymbolSelectedComputeAsset: string,
  dtBalanceSelectedComputeAsset: string,
  isConsumable: boolean,
  isAlgorithmConsumable: boolean,
  hasPreviousOrderSelectedComputeAsset: boolean,
  selectedComputeAssetType: string,
  hasDatatokenSelectedComputeAsset: boolean,
  isBalanceSufficient: boolean,
  isSupportedOceanNetwork: boolean,
  isAccountConnected: boolean,
  algorithmPriceType: string
) {
  const selectedType = assetTypeLabel(selectedComputeAssetType)
  const text =
    (!dtSymbolSelectedComputeAsset && !dtBalanceSelectedComputeAsset) ||
    isConsumable === false ||
    isAlgorithmConsumable === false
      ? ''
      : hasPreviousOrderSelectedComputeAsset &&
        isAccountConnected &&
        isSupportedOceanNetwork
      ? translate(
          'You already bought the selected {assetType}, allowing you to use it without paying again.',
          { assetType: selectedType }
        )
      : hasDatatokenSelectedComputeAsset
      ? translate(
          'You own {balance} {symbol} allowing you to use the selected {assetType} by spending 1 {symbol}, but without paying OCEAN again.',
          {
            balance: dtBalanceSelectedComputeAsset,
            symbol: dtSymbolSelectedComputeAsset,
            assetType: selectedType
          }
        )
      : isAccountConnected && !isSupportedOceanNetwork
      ? translate('Connect to the correct network to interact with this asset.')
      : isBalanceSufficient === false
      ? ''
      : algorithmPriceType === 'free'
      ? translate('Additionally, the selected {assetType} is free to use.', {
          assetType: selectedType
        })
      : translate(
          'Additionally, you will buy 1 {symbol} for the {assetType} and send it back to the publisher.',
          { symbol: dtSymbolSelectedComputeAsset, assetType: selectedType }
        )
  return text
}

function getComputeAssetHelpText(
  hasPreviousOrder: boolean,
  hasDatatoken: boolean,
  btSymbol: string,
  dtSymbol: string,
  dtBalance: string,
  isConsumable: boolean,
  consumableFeedback: string,
  isBalanceSufficient: boolean,
  algorithmPriceType: string,
  priceType: string,
  hasPreviousOrderSelectedComputeAsset?: boolean,
  hasDatatokenSelectedComputeAsset?: boolean,
  assetType?: string,
  dtSymbolSelectedComputeAsset?: string,
  dtBalanceSelectedComputeAsset?: string,
  selectedComputeAssetType?: string,
  isAlgorithmConsumable?: boolean,
  isSupportedOceanNetwork?: boolean,
  isAccountConnected?: boolean,
  hasProviderFee?: boolean,
  insufficientSymbol?: string | null
) {
  const computeAssetHelpText = getConsumeHelpText(
    btSymbol,
    dtBalance,
    dtSymbol,
    hasDatatoken,
    hasPreviousOrder,
    assetType,
    isConsumable,
    isBalanceSufficient,
    consumableFeedback,
    isSupportedOceanNetwork,
    isAccountConnected,
    priceType,
    insufficientSymbol
  )

  const computeAlgoHelpText = getAlgoHelpText(
    dtSymbolSelectedComputeAsset,
    dtBalanceSelectedComputeAsset,
    isConsumable,
    isAlgorithmConsumable,
    hasPreviousOrderSelectedComputeAsset,
    selectedComputeAssetType,
    hasDatatokenSelectedComputeAsset,
    isBalanceSufficient,
    isSupportedOceanNetwork,
    isAccountConnected,
    algorithmPriceType
  )

  const providerFeeHelpText = hasProviderFee
    ? translate(
        'In order to start the job you also need to pay the fees for renting the c2d resources.'
      )
    : translate(
        'The C2D resources required to start the job are available, no payment is required for them.'
      )
  let computeHelpText = `${computeAssetHelpText} ${computeAlgoHelpText} ${providerFeeHelpText}`

  computeHelpText = computeHelpText.replace(/^\s+/, '')
  return computeHelpText
}

export default function ButtonBuy({
  action,
  disabled,
  hasPreviousOrder,
  hasDatatoken,
  btSymbol,
  dtSymbol,
  dtBalance,
  assetType,
  assetTimeout,
  isConsumable,
  consumableFeedback,
  isBalanceSufficient,
  hasPreviousOrderSelectedComputeAsset,
  hasDatatokenSelectedComputeAsset,
  dtSymbolSelectedComputeAsset,
  dtBalanceSelectedComputeAsset,
  selectedComputeAssetType,
  onClick,
  stepText,
  isLoading,
  type,
  priceType,
  algorithmPriceType,
  isAlgorithmConsumable,
  hasProviderFee,
  retry,
  isSupportedOceanNetwork,
  isAccountConnected,
  computeWizard,
  insufficientSymbol
}: ButtonBuyProps): ReactElement {
  const { t } = useI18n()
  const buttonText = retry
    ? t('Retry')
    : action === 'download'
    ? hasPreviousOrder
      ? t('Download')
      : priceType === 'free'
      ? t('Get')
      : assetTimeout === 'Forever'
      ? t('Buy')
      : t('Buy for {timeout}', {
          timeout: formatDurationLabel(assetTimeout, t)
        })
    : hasPreviousOrder &&
      hasPreviousOrderSelectedComputeAsset &&
      !hasProviderFee
    ? t('Start Compute Job')
    : priceType === 'free' && algorithmPriceType === 'free'
    ? t('Order Compute Job')
    : t('Buy Compute Job')

  function message(): string {
    let message = ''
    if (action === 'download') {
      message = getConsumeHelpText(
        btSymbol,
        dtBalance,
        dtSymbol,
        hasDatatoken,
        hasPreviousOrder,
        assetType,
        isConsumable,
        isBalanceSufficient,
        consumableFeedback,
        isSupportedOceanNetwork,
        isAccountConnected,
        priceType,
        insufficientSymbol || ''
      )
    } else {
      message = getComputeAssetHelpText(
        hasPreviousOrder,
        hasDatatoken,
        btSymbol,
        dtSymbol,
        dtBalance,
        isConsumable,
        consumableFeedback,
        isBalanceSufficient,
        algorithmPriceType,
        priceType,
        hasPreviousOrderSelectedComputeAsset,
        hasDatatokenSelectedComputeAsset,
        assetType,
        dtSymbolSelectedComputeAsset,
        dtBalanceSelectedComputeAsset,
        selectedComputeAssetType,
        isAlgorithmConsumable,
        isSupportedOceanNetwork,
        isAccountConnected,
        hasProviderFee,
        insufficientSymbol || ''
      )
    }

    return message
  }
  return (
    <div
      className={`${styles.actions} ${
        action === 'download' && priceType === 'free' ? styles.noMargin : ''
      }`}
    >
      {isLoading ? (
        <div className={styles.loaderWrap}>
          <Loader
            message={stepText}
            noMargin={true}
            className={
              action === 'download' &&
              priceType === 'free' &&
              (stepText === ORDERING_STEP || stepText === t(ORDERING_STEP))
                ? styles.orderingAsset
                : ''
            }
          />
        </div>
      ) : (
        <>
          <Button
            style="accent"
            type={type}
            onClick={onClick}
            disabled={disabled}
            className={`${action === 'compute' ? styles.actionsCenter : ''} ${
              action === 'download' && priceType === 'free'
                ? styles.freeAssetButton
                : ''
            }`}
          >
            {action === 'download' && priceType === 'free' && <Download2SVG />}
            {buttonText}
          </Button>
          {!computeWizard && message() && (
            <div className={styles.help}>{message()}</div>
          )}
        </>
      )}
    </div>
  )
}
