import { FormEvent, ReactElement, RefObject } from 'react'
import Button from '@shared/atoms/Button'
import styles from './index.module.css'
import { FormikContextType, useFormikContext } from 'formik'
import { FormComputeData } from '@components/ComputeWizard/_types'
import ButtonBuy from '@components/Asset/AssetActions/ButtonBuy'
import { getDatasetSteps } from '@components/ComputeWizard/_steps'
import { useI18n } from '@context/I18n'

interface WizardActionsProps {
  disabled?: boolean
  action?: 'compute'
  continueButtonText?: string
  scrollToRef?: RefObject<any>
  isContinueDisabled?: boolean
  rightAlignFirstStep?: boolean
  hasPreviousOrder?: boolean
  hasDatatoken?: boolean
  btSymbol?: string
  dtSymbol?: string
  dtBalance?: string
  assetType?: string
  assetTimeout?: string
  isConsumable?: boolean
  consumableFeedback?: string
  hasPreviousOrderSelectedComputeAsset?: boolean
  hasDatatokenSelectedComputeAsset?: boolean
  dtSymbolSelectedComputeAsset?: string
  dtBalanceSelectedComputeAsset?: string
  selectedComputeAssetType?: string
  isBalanceSufficient?: boolean
  isLoading?: boolean
  onClick?: (e: FormEvent<HTMLButtonElement>) => void
  stepText?: string
  priceType?: string
  algorithmPriceType?: string
  isAlgorithmConsumable?: boolean
  isSupportedOceanNetwork?: boolean
  isAccountConnected?: boolean
  hasProviderFee?: boolean
  retry?: boolean
  computeWizard?: boolean
  extraFeesLoaded?: boolean
  isInitLoading?: boolean
  onInitCompute?: () => void
}

export default function WizardActions({
  continueButtonText,
  scrollToRef,
  isContinueDisabled,
  rightAlignFirstStep = true,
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
  stepText,
  isLoading,
  priceType,
  algorithmPriceType,
  isAlgorithmConsumable,
  hasProviderFee,
  retry,
  isSupportedOceanNetwork,
  isAccountConnected,
  computeWizard,
  extraFeesLoaded,
  isInitLoading,
  onInitCompute
}: WizardActionsProps): ReactElement {
  const { t } = useI18n()
  const {
    values,
    isSubmitting,
    setFieldValue,
    errors,
    isValid
  }: FormikContextType<FormComputeData> = useFormikContext()

  const hasUserParamsStep = Boolean(values?.isUserParameters)
  const withoutDataset = Boolean(values?.withoutDataset)
  const steps = getDatasetSteps(hasUserParamsStep, withoutDataset)
  const totalSteps = steps.length
  const currentStep = values.user.stepCurrent
  const isLastStep = currentStep === totalSteps

  const handleAction = (action: 'next' | 'prev') => {
    const newStep = action === 'next' ? currentStep + 1 : currentStep - 1
    if (newStep >= 1 && newStep <= totalSteps) {
      setFieldValue('user.stepCurrent', newStep)
    }
    if (scrollToRef?.current) scrollToRef.current.scrollIntoView()
  }

  const handleNext = (e: FormEvent) => {
    e.preventDefault()
    setFieldValue(`step${currentStep}Completed`, true)
    handleAction('next')
  }

  const handlePrevious = (e: FormEvent) => {
    e.preventDefault()
    handleAction('prev')
  }

  const isFirstStep = currentStep === 1
  const actionsClassName =
    isFirstStep && rightAlignFirstStep ? styles.actionsRight : styles.actions
  const isReviewStepReady =
    values.termsAndConditions &&
    values.acceptPublishingLicense &&
    values.credentialsVerified
  const isFinalComputeActionDisabled =
    disabled || !isReviewStepReady || isBalanceSufficient === false

  if (isLastStep) {
    console.log('[WizardActions] submit button state', {
      disabled,
      isReviewStepReady,
      isBalanceSufficient,
      credentialsVerified: values.credentialsVerified,
      termsAndConditions: values.termsAndConditions,
      acceptPublishingLicense: values.acceptPublishingLicense,
      isFinalComputeActionDisabled,
      isValid,
      validationErrors: errors,
      validationErrorKeys: Object.keys(errors || {})
    })
  }

  const PurchaseButton = () => (
    <ButtonBuy
      action={action}
      disabled={isFinalComputeActionDisabled}
      hasPreviousOrder={hasPreviousOrder}
      hasDatatoken={hasDatatoken}
      btSymbol={btSymbol}
      dtSymbol={dtSymbol}
      dtBalance={dtBalance}
      assetTimeout={assetTimeout}
      assetType={assetType}
      hasPreviousOrderSelectedComputeAsset={
        hasPreviousOrderSelectedComputeAsset
      }
      hasDatatokenSelectedComputeAsset={hasDatatokenSelectedComputeAsset}
      dtSymbolSelectedComputeAsset={dtSymbolSelectedComputeAsset}
      dtBalanceSelectedComputeAsset={dtBalanceSelectedComputeAsset}
      selectedComputeAssetType={selectedComputeAssetType}
      stepText={stepText}
      isLoading={isLoading}
      type="submit"
      priceType={priceType}
      algorithmPriceType={algorithmPriceType}
      isBalanceSufficient={isBalanceSufficient}
      isConsumable={isConsumable}
      consumableFeedback={consumableFeedback}
      isAlgorithmConsumable={isAlgorithmConsumable}
      isSupportedOceanNetwork={isSupportedOceanNetwork}
      hasProviderFee={hasProviderFee}
      retry={retry}
      isAccountConnected={isAccountConnected}
      computeWizard={computeWizard}
    />
  )

  const ComputeButton = () => {
    if (!extraFeesLoaded) {
      return (
        <Button
          style="gradient"
          type="button"
          onClick={onInitCompute}
          disabled={isInitLoading || isFinalComputeActionDisabled}
        >
          {isInitLoading ? t('Calculating...') : t('Calculate Extra Fees')}
        </Button>
      )
    }
    return <PurchaseButton />
  }

  return (
    <footer className={actionsClassName}>
      {currentStep > 1 && (
        <Button type="button" onClick={handlePrevious} disabled={isSubmitting}>
          {t('Back')}
        </Button>
      )}
      {!isLastStep ? (
        <Button
          style="accent"
          type="button"
          onClick={handleNext}
          disabled={isContinueDisabled}
        >
          {continueButtonText ?? t('Continue')}
        </Button>
      ) : (
        <ComputeButton />
      )}
    </footer>
  )
}
