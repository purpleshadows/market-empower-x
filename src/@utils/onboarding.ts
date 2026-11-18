import { getSupportedChainIds } from 'chains.config.cjs'
import { msg } from '@utils/i18n'

interface IErrorParams {
  accountId: string
  web3Provider: boolean
  networkId: number
}

const getErrorMessage = ({
  accountId,
  web3Provider,
  networkId
}: IErrorParams): string => {
  // English; the call sites show it with t(...).
  if (!accountId || !web3Provider) {
    return msg(
      'Looks like your account is not connected to the portal, please go back to the "Connect" step.'
    )
  }
  if (!getSupportedChainIds().includes(networkId)) {
    return msg(
      'Looks like you are not connected to a supported network, please go back to the "Network" step.'
    )
  }

  return msg('Looks like something went wrong, please try again.')
}

export { getErrorMessage }
