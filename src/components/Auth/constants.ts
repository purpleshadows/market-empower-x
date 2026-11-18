import type { BrandPanelIconVariant } from './AuthLayout/BrandPanelArtwork'
import siteContent from '../../../content/site.json'
import { msg } from '@utils/i18n'

// content/site.json is swapped per brand at build time (see scripts/apply-brand.cjs),
// so this resolves to the active brand's name (Empower-X, RegenAg-X, …).
export const { siteTitle } = siteContent

export type AuthTab = 'login' | 'signup'

export interface AuthFeature {
  icon: BrandPanelIconVariant
  text: string
}

export interface AuthPanelContent {
  title: string
  description: string
  features?: AuthFeature[]
}

export const OIDC_LOGOUT_PENDING_KEY = 'oidc_logout_pending'
export const OIDC_LOGOUT_RETURN_FALLBACK_MS = 1500

export const authTabLabels: Record<AuthTab, string> = {
  login: msg('Sign in'),
  signup: msg('Create account')
}

export const authBrandDefaults: {
  title: string
  description: string
  features: AuthFeature[]
  trustLabel: string
  trustBadges: string[]
} = {
  title: siteTitle,
  description: msg(
    'Discover, publish and manage data, software and AI services inside your own Ocean-powered dataspace.'
  ),
  features: [
    {
      icon: 'marketplace',
      text: msg('Publish and discover service offerings')
    },
    {
      icon: 'access',
      text: msg('Keep catalogue discovery scoped to your dataspace')
    },
    { icon: 'interop', text: msg('Standardized, interoperable metadata') },
    { icon: 'compute', text: msg('Private computation with Compute-to-Data') }
  ],
  trustLabel: msg('Built for trusted data exchange'),
  // Kept in English (compared in BrandPanel); translated where shown.
  trustBadges: [
    msg('SSI Verification'),
    msg('Gaia-X Aligned'),
    msg('Compute-to-Data')
  ]
}

// Texts below are English keys: render them with t(...).
export const authLoginCopy = {
  title: msg('Welcome back'),
  subtitle: msg("Sign in to your organization's data marketplace"),
  // {siteTitle} is the active brand's name
  ssoLabel: msg('Log in to {siteTitle}'),
  ssoLoadingLabel: msg('Redirecting to login...')
}

export const authSignupCopy = {
  title: msg('Get started'),
  subtitle: msg("Create your organization's marketplace account"),
  ssoLabel: msg('Sign up to {siteTitle}'),
  ssoLoadingLabel: msg('Redirecting to signup...'),
  // {terms} and {privacy} are replaced by the two links
  termsText: msg(
    'By creating an account, you agree to our {terms} and {privacy}'
  ),
  termsLabel: msg('Terms of Service'),
  privacyLabel: msg('Privacy Policy')
}

export const authSetupCopy = {
  title: msg('One more step to enter the marketplace'),
  subtitle: msg('Connect your wallet and SSI to finish secure access setup.'),
  walletOnlySubtitle: msg('Connect your wallet to finish secure access setup.'),
  greeting: msg('Welcome back, {name}!'),
  signupGreeting: msg('Welcome, {name}!'),
  signupSubtitle: msg(
    'Connect your wallet and SSI to finish setting up secure access.'
  ),
  signupWalletOnlySubtitle: msg(
    'Connect your wallet to finish setting up secure access.'
  ),
  ssoStep: msg('Company SSO'),
  ssoMeta: msg('Company sign-in complete'),
  walletStep: msg('Connect your Web3 wallet'),
  walletPending: msg('Connect your Web3 wallet to continue'),
  walletActive: msg('Connect your Web3 wallet to continue'),
  walletComplete: msg('Wallet connected'),
  ssiStep: msg('Establish SSI session'),
  ssiPending: msg('Connect your wallet first to unlock SSI setup'),
  ssiNetwork: msg('Switch to an SSI-supported network to continue'),
  ssiActive: msg('Connect your SSI wallet to finish secure access'),
  ssiConnecting: msg('Confirm the SSI request in your wallet'),
  ssiComplete: msg('SSI session established'),
  connectWallet: msg('Connect wallet'),
  connectBrowserWallet: msg('Connect with Metamask'),
  connectDfnsWallet: msg('Connect with Smart Account'),
  connectSignerServer: msg('Connect to Signer Server'),
  dfnsConnecting: msg('Connecting Dfns...'),
  signerServerConnecting: msg('Connecting Signer Server...'),
  connectSsi: msg('Connect SSI wallet'),
  connectingSsi: msg('Connecting SSI...'),
  switchNetwork: msg('Switch network'),
  redirecting: msg('Access ready. Redirecting you now...'),
  wrongAccount: msg('Signed in with a different company account?'),
  wrongAccountAction: msg('Use another account')
}

export const authLogoutCopy = {
  title: msg('Logging you out'),
  subtitle: msg('Redirecting to Authentik to confirm sign out'),
  waiting: msg('Please wait a moment')
}
