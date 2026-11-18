'use client'
import type { AppProps } from 'next/app'
import Script from 'next/script'
import { ReactElement, useEffect, useState } from 'react'
import { UserPreferencesProvider } from '@context/UserPreferences'
import UrqlProvider from '@context/UrqlProvider'
import ConsentProvider from '@context/CookieConsent'
import { SearchBarStatusProvider } from '@context/SearchBarStatus'
import App from '../components/App'
import '@oceanprotocol/typographies/css/ocean-typo.css'
import '../stylesGlobal/styles.css'
import Decimal from 'decimal.js'
import MarketMetadataProvider from '@context/MarketMetadata'
import { WagmiProvider } from 'wagmi'
import { ConnectKitProvider } from 'connectkit'
import {
  connectKitTheme,
  createWagmiConfig,
  removeLegacyWagmiCookies
} from '@utils/wallet'
import { FilterProvider } from '@context/Filter'
import { SsiWalletProvider } from '@context/SsiWallet'
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { AuthProvider } from '@utils/authProvider'
import AuthGuard from '@components/Auth/AuthGuard/AuthGuard'
import { maybeInitAnalytics } from '@utils/analytics'
import { I18nProvider, useI18n } from '@context/I18n'
import { LOCALES } from '@utils/i18n'

const queryClient = new QueryClient()

// The wallet-connect window has its own Catalan and Spanish texts.
function LocalizedConnectKit({
  children
}: {
  children: ReactElement
}): ReactElement {
  const { locale } = useI18n()
  const language = LOCALES.find((l) => l.code === locale)?.connectKit
  return (
    <ConnectKitProvider
      options={{ initialChainId: 0, language }}
      customTheme={connectKitTheme}
    >
      {children}
    </ConnectKitProvider>
  )
}
function MyApp({ Component, pageProps }: AppProps): ReactElement {
  const [mounted, setMounted] = useState(false)
  const [wagmiConfig] = useState(() => createWagmiConfig())

  useEffect(() => {
    setMounted(true)
    removeLegacyWagmiCookies()
    maybeInitAnalytics()
  }, [])

  if (!mounted) return null

  Decimal.set({ rounding: 1 })

  return (
    <I18nProvider>
      <QueryClientProvider client={queryClient}>
        <Script src="/runtime-config.js" strategy="beforeInteractive" />
        <WagmiProvider config={wagmiConfig}>
          <LocalizedConnectKit>
            <MarketMetadataProvider>
              <UrqlProvider>
                <UserPreferencesProvider>
                  <ConsentProvider>
                    <SearchBarStatusProvider>
                      <FilterProvider>
                        <SsiWalletProvider>
                          <AuthProvider>
                            <App>
                              <AuthGuard>
                                <Component {...pageProps} />
                              </AuthGuard>
                            </App>
                          </AuthProvider>
                        </SsiWalletProvider>
                      </FilterProvider>
                    </SearchBarStatusProvider>
                  </ConsentProvider>
                </UserPreferencesProvider>
              </UrqlProvider>
            </MarketMetadataProvider>
          </LocalizedConnectKit>
        </WagmiProvider>
      </QueryClientProvider>
    </I18nProvider>
  )
}

export default MyApp
