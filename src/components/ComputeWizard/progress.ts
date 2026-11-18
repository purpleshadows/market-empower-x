import { translate } from '@utils/i18n'

export type ComputeStartProgressPhase =
  | 'escrow'
  | `dataset:${number}`
  | 'algorithm'
  | 'create'

export type ComputeStartProgressStatus =
  | 'pending'
  | 'active'
  | 'completed'
  | 'skipped'
  | 'error'

export type ComputeStartProgressStep = {
  id: ComputeStartProgressPhase
  label: string
  shortLabel: string
  status: ComputeStartProgressStatus
}

type ComputeStartProgressAssets = {
  datasets?: Array<{ name?: string }>
  algorithm?: { name?: string }
}

function capitalizeFirstLetter(value: string): string {
  return value ? value.charAt(0).toUpperCase() + value.slice(1) : value
}

export function getDatasetProgressPhase(
  index: number
): ComputeStartProgressPhase {
  return `dataset:${index}`
}

export function createComputeStartProgress({
  datasets = [],
  algorithm
}: ComputeStartProgressAssets = {}): ComputeStartProgressStep[] {
  // Labels are translated when the progress list is created (on each start).
  return [
    {
      id: 'escrow',
      label: translate('Prepare escrow funds and provider authorization'),
      shortLabel: translate('Escrow'),
      status: 'pending'
    },
    ...datasets.map(({ name }, index) => ({
      id: getDatasetProgressPhase(index),
      label: name
        ? translate('Approve and buy dataset: {name}', { name })
        : translate('Approve and buy dataset {number}', { number: index + 1 }),
      shortLabel: capitalizeFirstLetter(
        name || translate('Dataset {number}', { number: index + 1 })
      ),
      status: 'pending' as const
    })),
    ...(algorithm
      ? [
          {
            id: 'algorithm' as const,
            label: algorithm.name
              ? translate('Approve and buy algorithm: {name}', {
                  name: algorithm.name
                })
              : translate('Approve and buy algorithm'),
            shortLabel: capitalizeFirstLetter(
              algorithm.name || translate('Algorithm')
            ),
            status: 'pending' as const
          }
        ]
      : []),
    {
      id: 'create',
      label: translate('Creating job in progress'),
      shortLabel: translate('Create job'),
      status: 'pending'
    }
  ]
}
