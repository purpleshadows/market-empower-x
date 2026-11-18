import { useCallback } from 'react'
import { LoggerInstance } from '@oceanprotocol/lib'
import { toast } from 'react-toastify'
import {
  getCurrentLocale,
  Locale,
  msg,
  translate,
  translateText
} from '@utils/i18n'
import useSsiAllowedChain from './useSsiAllowedChain'
import useNetworkMetadata from './useNetworkMetadata'

const UNSUPPORTED_CHAIN_MESSAGE = msg(
  'Blockchain {network} not supported. SSI signature cannot be initiated on this network.'
)

export default function useSsiChainGuard() {
  const { chainId, isSsiChainAllowed, isSsiChainReady } = useSsiAllowedChain()
  const { networkDisplayName } = useNetworkMetadata(chainId)

  const getUnsupportedChainMessage = useCallback(
    (locale: Locale) => {
      // 'Unknown' is the metadata helper's English fallback, not a name.
      const network =
        (networkDisplayName !== 'Unknown' && networkDisplayName) ||
        (chainId
          ? translateText(locale, msg('Chain ID {chainId}'), { chainId })
          : translateText(locale, msg('Unknown')))
      return translateText(locale, UNSUPPORTED_CHAIN_MESSAGE, { network })
    },
    [networkDisplayName, chainId]
  )

  const ensureAllowedChainForSsi = useCallback((): boolean => {
    if (!isSsiChainReady) {
      toast.info(
        translate('Checking network support. Please try again in a moment.')
      )
      return false
    }

    if (isSsiChainAllowed) return true

    // English in the log, the user's language in the toast.
    LoggerInstance.error(getUnsupportedChainMessage('en'))
    toast.error(getUnsupportedChainMessage(getCurrentLocale()))
    return false
  }, [isSsiChainAllowed, isSsiChainReady, getUnsupportedChainMessage])

  return {
    isAllowedChain: isSsiChainAllowed,
    ensureAllowedChainForSsi
  }
}
