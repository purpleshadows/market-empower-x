import React from 'react'
import { ComputeFlow, FormComputeData, StepContent } from './_types'
import { initialValues } from './_constants'
import { msg } from '@utils/i18n'

export const LAST_TRACKED_COMPLETION_STEP = 7

type ComputeWizardStepTitle =
  | 'User Parameters'
  | 'Select C2D Environment'
  | 'C2D Environment Configuration'
  | 'Job Results Storage'
  | 'Review'

export function createInitialValues(flow: ComputeFlow): FormComputeData {
  const clonedValues = JSON.parse(
    JSON.stringify(initialValues)
  ) as FormComputeData
  return {
    ...clonedValues,
    flow
  }
}

// Titles stay English (they identify the steps); Navigation translates them.
function createStep(step: number, title: string): StepContent {
  return { step, title, component: React.createElement('div') }
}

export function getDatasetSteps(
  hasUserParamsStep: boolean,
  withoutDataset: boolean
): StepContent[] {
  const steps: StepContent[] = [createStep(1, msg('Select Datasets'))]

  if (withoutDataset) {
    let stepCounter = 2

    if (hasUserParamsStep) {
      steps.push(createStep(stepCounter++, msg('User Parameters')))
    }

    steps.push(
      createStep(stepCounter++, msg('Select C2D Environment')),
      createStep(stepCounter++, msg('C2D Environment Configuration')),
      createStep(stepCounter++, msg('Job Results Storage')),
      createStep(stepCounter, msg('Review'))
    )

    return steps
  }

  steps.push(
    createStep(2, msg('Select Services')),
    createStep(3, msg('Preview Selected Datasets & Services'))
  )

  if (hasUserParamsStep) {
    steps.push(
      createStep(4, msg('User Parameters')),
      createStep(5, msg('Select C2D Environment')),
      createStep(6, msg('C2D Environment Configuration')),
      createStep(7, msg('Job Results Storage')),
      createStep(8, msg('Review'))
    )
  } else {
    steps.push(
      createStep(4, msg('Select C2D Environment')),
      createStep(5, msg('C2D Environment Configuration')),
      createStep(6, msg('Job Results Storage')),
      createStep(7, msg('Review'))
    )
  }

  return steps
}

function getRequiredStepNumber(
  steps: StepContent[],
  title: Exclude<ComputeWizardStepTitle, 'User Parameters'>
): number {
  const step = steps.find((item) => item.title === title)

  if (!step) {
    throw new Error(`Missing compute wizard step: ${title}`)
  }

  return step.step
}

export function getComputeWizardStepNumbers(
  hasUserParamsStep: boolean,
  withoutDataset: boolean
): {
  userParameters?: number
  selectEnvironment: number
  configureEnvironment: number
  jobResultsStorage: number
  review: number
} {
  const steps = getDatasetSteps(hasUserParamsStep, withoutDataset)

  return {
    userParameters: steps.find((item) => item.title === 'User Parameters')
      ?.step,
    selectEnvironment: getRequiredStepNumber(steps, 'Select C2D Environment'),
    configureEnvironment: getRequiredStepNumber(
      steps,
      'C2D Environment Configuration'
    ),
    jobResultsStorage: getRequiredStepNumber(steps, 'Job Results Storage'),
    review: getRequiredStepNumber(steps, 'Review')
  }
}
