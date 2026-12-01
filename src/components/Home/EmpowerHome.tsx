import {
  ChangeEvent,
  CSSProperties,
  FormEvent,
  KeyboardEvent,
  ReactElement,
  useEffect,
  useRef,
  useState
} from 'react'
import Link from 'next/link'
import { useRouter } from 'next/router'
import { toast } from 'react-toastify'
import { useAccount, useChainId } from 'wagmi'

import EmpowerHeader from '@components/Header/EmpowerHeader'
import Wallet from '@components/Header/Wallet'
import { SsiWallet } from '@components/Header/SsiWallet'
import { tokenLogos } from '@components/Header/NetworkMenu/AddTokenList'
import { useMarketMetadata } from '@context/MarketMetadata'
import { useSearchBarStatus } from '@context/SearchBarStatus'
import { useUserPreferences } from '@context/UserPreferences'
import { addTokenToWallet } from '@utils/wallet'
import { addExistingParamsToUrl } from '../Search/utils'
import homeContent from '../../../content/brand/home.json'
import styles from './EmpowerHome.module.css'

const catalogueUrl = '/search?sort=indexedMetadata.event.block&sortOrder=desc'

type IconName =
  | 'publish'
  | 'search'
  | 'catalogue'
  | 'wallet'
  | 'connect'
  | 'tokens'
  | 'funds'
  | 'ssi'
  | 'ready'
  | 'sovereignty'
  | 'interoperability'
  | 'business'
  | 'governance'
  | 'security'
  | 'check'

// Brand copy for the designed home page lives in content/brand/home.json,
// copied from brands/<brand>/content/brand/home.json by scripts/apply-brand.cjs.
// Images and whole sections are optional so a brand can leave them out.
interface HomeOnboardingStep {
  id: string
  name: string
  icon: IconName
  title: string
  copy: string
}

interface HomeTrustMark {
  icon?: IconName | ''
  label: string
  variant?: 'ocean' | ''
}

interface HomeContent {
  hero: {
    eyebrow?: string
    title: string
    copy?: string
    publishLabel: string
    searchPlaceholder: string
    searchAriaLabel: string
    catalogueLabel: string
    backgroundImage?: string
  }
  onboarding: {
    title: string
    intro: string
    steps: HomeOnboardingStep[]
    fundsMainnet: Pick<HomeOnboardingStep, 'name' | 'title' | 'copy'>
  }
  standards?: {
    title: string
    items: { icon: IconName; title: string; copy: string }[]
  }
  compute?: {
    badge?: string
    title: string
    copy: string
    checks?: string[]
    image?: string
    imageAlt?: string
  }
  vision?: {
    eyebrow?: string
    title: string
    lead?: string
    copy?: string
    image?: string
    imageAlt?: string
  }
  trust?: {
    title: string
    image?: string
    imageAlt?: string
    imageWidth?: number
    imageHeight?: number
    marks?: HomeTrustMark[]
  }
}

const content = homeContent as HomeContent

function Icon({ name, className }: { name: IconName; className?: string }) {
  const paths: Record<IconName, ReactElement> = {
    publish: (
      <>
        <path d="M12 3v12m0-12 4 4m-4-4L8 7" />
        <path d="M5 12v7h14v-7" />
      </>
    ),
    search: (
      <>
        <circle cx="10.5" cy="10.5" r="5.5" />
        <path d="m15 15 4 4" />
      </>
    ),
    catalogue: (
      <>
        <rect x="4" y="4" width="6" height="6" />
        <rect x="14" y="4" width="6" height="6" />
        <rect x="4" y="14" width="6" height="6" />
        <rect x="14" y="14" width="6" height="6" />
      </>
    ),
    wallet: (
      <>
        <path d="M4 7h15v12H4z" />
        <path d="M4 7V5h12v2m0 5h4v4h-4a2 2 0 0 1 0-4Z" />
      </>
    ),
    connect: (
      <>
        <path d="M9 15 7 17a4 4 0 0 1-6-6l3-3a4 4 0 0 1 6 0" />
        <path d="m15 9 2-2a4 4 0 0 1 6 6l-3 3a4 4 0 0 1-6 0" />
        <path d="m8 16 8-8" />
      </>
    ),
    tokens: (
      <>
        <circle cx="10" cy="12" r="6" />
        <path d="M10 9v6m-2-4.5h3.2a1.5 1.5 0 0 1 0 3H8" />
        <path d="M18 7v6m-3-3h6" />
      </>
    ),
    funds: (
      <>
        <rect x="3" y="6" width="18" height="13" rx="2" />
        <path d="M3 10h18m-6 5h3" />
        <path d="m7 3 2-2 2 2" />
      </>
    ),
    ssi: (
      <>
        <path d="M12 3 5 6v5c0 4.5 2.8 7.8 7 10 4.2-2.2 7-5.5 7-10V6l-7-3Z" />
        <path d="m9 12 2 2 4-4" />
      </>
    ),
    ready: (
      <>
        <circle cx="12" cy="12" r="9" />
        <path d="m8 12 2.5 2.5L16 9" />
      </>
    ),
    sovereignty: (
      <>
        <path d="M12 3 5 6v5c0 4.5 2.8 7.8 7 10 4.2-2.2 7-5.5 7-10V6l-7-3Z" />
        <rect x="9" y="10" width="6" height="5" />
        <path d="M10 10V8.5a2 2 0 0 1 4 0V10" />
      </>
    ),
    interoperability: (
      <>
        <circle cx="12" cy="5" r="2" />
        <circle cx="5" cy="17" r="2" />
        <circle cx="19" cy="17" r="2" />
        <path d="m10.8 6.8-4.6 8.4m7-8.4 4.6 8.4M7 17h10" />
      </>
    ),
    business: (
      <>
        <rect x="3" y="6" width="18" height="13" />
        <path d="M7 6V4h10v2M3 11h18m-11 3h4" />
      </>
    ),
    governance: (
      <>
        <path d="M4 7h16M7 7v11m5-11v11m5-11v11M3 20h18M12 3 3 7h18l-9-4Z" />
      </>
    ),
    security: (
      <>
        <path d="M12 3 5 6v5c0 4.5 2.8 7.8 7 10 4.2-2.2 7-5.5 7-10V6l-7-3Z" />
        <path d="m9 12 2 2 4-4" />
      </>
    ),
    check: (
      <>
        <circle cx="12" cy="12" r="9" />
        <path d="m8 12 2.5 2.5L16 9" />
      </>
    )
  }

  return (
    <svg
      className={className}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.7"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      {paths[name]}
    </svg>
  )
}

async function clearSearch() {
  const searchParams = new URLSearchParams(window.location.href)
  const text = searchParams.get('text')

  if (text) {
    await addExistingParamsToUrl(location, ['text', 'owner', 'tags'])
  }
}

function Hero(): ReactElement {
  const router = useRouter()
  const [value, setValue] = useState('')
  const searchInput = useRef<HTMLInputElement>(null)
  const {
    isSearchBarVisible,
    setSearchBarVisible,
    homeSearchBarFocus,
    setHomeSearchBarFocus
  } = useSearchBarStatus()

  useEffect(() => {
    setSearchBarVisible(false)
    setHomeSearchBarFocus(false)
  }, [setSearchBarVisible, setHomeSearchBarFocus])

  useEffect(() => {
    if ((isSearchBarVisible || homeSearchBarFocus) && searchInput.current) {
      searchInput.current.focus()
    }
  }, [homeSearchBarFocus, isSearchBarVisible])

  async function startSearch() {
    const url = await addExistingParamsToUrl(location, [
      'text',
      'owner',
      'tags'
    ])
    router.push(`${url}&text=${encodeURIComponent(value || ' ')}`)
  }

  function handleChange(event: ChangeEvent<HTMLInputElement>) {
    setValue(event.target.value)
    if (event.target.value === '') clearSearch()
  }

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    startSearch()
  }

  function handleKeyDown(event: KeyboardEvent<HTMLInputElement>) {
    if (event.key === 'Enter') {
      event.preventDefault()
      startSearch()
    }
  }

  const { hero } = content
  // Optional brand photo behind the hero. A dark overlay (CSS) keeps the
  // white text readable; brands without an image keep the light hero.
  const heroImageStyle = hero.backgroundImage
    ? ({
        '--hero-image': `url(${JSON.stringify(hero.backgroundImage)})`
      } as CSSProperties)
    : undefined

  return (
    <section
      className={
        hero.backgroundImage
          ? `${styles.hero} ${styles.heroWithImage}`
          : styles.hero
      }
      style={heroImageStyle}
    >
      <div className={styles.heroInner}>
        {hero.eyebrow && <span className={styles.eyebrow}>{hero.eyebrow}</span>}
        <h1>{hero.title}</h1>
        {hero.copy && <p className={styles.heroCopy}>{hero.copy}</p>}
        <div className={styles.heroActions}>
          <button
            type="button"
            className={styles.primaryButton}
            onClick={() => router.push('/publish/1')}
          >
            <Icon name="publish" />
            {hero.publishLabel}
          </button>
          <form className={styles.searchForm} onSubmit={handleSubmit}>
            <Icon name="search" className={styles.searchIcon} />
            <input
              ref={searchInput}
              type="search"
              name="search"
              value={value}
              placeholder={hero.searchPlaceholder}
              onChange={handleChange}
              onKeyDown={handleKeyDown}
              aria-label={hero.searchAriaLabel}
            />
          </form>
        </div>
        <Link className={styles.catalogueLink} href={catalogueUrl}>
          <Icon name="catalogue" />
          {hero.catalogueLabel}
        </Link>
      </div>
    </section>
  )
}

const mainnetChainIds = [1, 10, 56, 137, 43114, 42161, 8453, 100]

const onboardingSteps = content.onboarding.steps

function QuickStart(): ReactElement {
  const [currentStep, setCurrentStep] = useState(0)
  const [tokenBeingAdded, setTokenBeingAdded] = useState<string>()
  const { isConnected } = useAccount()
  const chainId = useChainId()
  const { approvedBaseTokens } = useMarketMetadata()
  const { showOnboardingModule } = useUserPreferences()
  const isMainnet = mainnetChainIds.includes(chainId)
  // The funds step text in home.json is the testnet (faucet) variant;
  // fundsMainnet replaces it on mainnet networks.
  const steps = onboardingSteps.map((step) =>
    step.id === 'funds' && isMainnet
      ? { ...step, ...content.onboarding.fundsMainnet }
      : step
  )
  const step = steps[currentStep]
  const importableTokens =
    approvedBaseTokens?.filter((token) =>
      token.symbol.toLowerCase().includes('euro')
    ) || []
  const fundingLinks = isMainnet
    ? [
        { label: 'Kraken', url: 'https://www.kraken.com/' },
        { label: 'Crypto.com', url: 'https://crypto.com/' },
        { label: 'Bitpanda', url: 'https://www.bitpanda.com/' },
        { label: 'Coinbase', url: 'https://www.coinbase.com/' }
      ]
    : chainId === 11155420
    ? [
        {
          label: 'OP Sepolia Faucet',
          url: 'https://www.alchemy.com/faucets/optimism-sepolia'
        },
        { label: 'Circle Token Faucet', url: 'https://faucet.circle.com/' }
      ]
    : [
        {
          label: 'ETH Sepolia Faucet',
          url: 'https://cloud.google.com/application/web3/faucet/ethereum/sepolia'
        },
        { label: 'Circle Token Faucet', url: 'https://faucet.circle.com/' }
      ]

  async function importToken(token: TokenInfo) {
    if (!isConnected || !window.ethereum?.request) {
      toast.error('Connect MetaMask before importing a token.')
      return
    }

    setTokenBeingAdded(token.symbol)
    try {
      await addTokenToWallet(
        token.address,
        token.symbol,
        token.decimals,
        tokenLogos?.[token.symbol]?.url
      )
      toast.success(`MetaMask opened for ${token.symbol}.`)
    } catch {
      toast.error(
        `Could not import ${token.symbol}. Check your wallet network.`
      )
    } finally {
      setTokenBeingAdded(undefined)
    }
  }

  function continueSetup() {
    setCurrentStep((current) => Math.min(current + 1, steps.length - 1))
  }

  if (!showOnboardingModule) return <></>

  return (
    <section className={styles.quickStart}>
      <div className={styles.sectionContainer}>
        <div className={styles.quickStartHeader}>
          <h2>{content.onboarding.title}</h2>
          <p>{content.onboarding.intro}</p>
        </div>
        <div className={styles.setupCard}>
          <ol className={styles.setupSteps}>
            {steps.map((item, index) => (
              <li
                key={item.id}
                className={index === currentStep ? styles.activeStep : ''}
              >
                <button type="button" onClick={() => setCurrentStep(index)}>
                  <span className={styles.stepIcon}>
                    <Icon name={item.icon} />
                  </span>
                  <span>
                    {index + 1}. {item.name}
                  </span>
                </button>
              </li>
            ))}
          </ol>
          <div className={styles.setupContent}>
            <h3>{step.title}</h3>
            <p>{step.copy}</p>
            <div className={styles.setupActions}>
              {step.id === 'metamask' && (
                <>
                  <a
                    className={styles.primaryButton}
                    href="https://metamask.io/download/"
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    Download MetaMask
                  </a>
                  <button
                    type="button"
                    className={styles.secondaryButton}
                    onClick={continueSetup}
                  >
                    I already have it
                  </button>
                </>
              )}
              {step.id === 'connect' && (
                <>
                  <div className={styles.onboardingWallet}>
                    <Wallet />
                  </div>
                  <button
                    type="button"
                    className={styles.secondaryButton}
                    onClick={continueSetup}
                  >
                    {isConnected ? 'Continue' : 'Continue setup'}
                  </button>
                </>
              )}
              {step.id === 'tokens' && (
                <>
                  {importableTokens.length > 0 ? (
                    importableTokens.map((token) => (
                      <button
                        key={token.address}
                        type="button"
                        className={styles.secondaryButton}
                        disabled={tokenBeingAdded === token.symbol}
                        onClick={() => importToken(token)}
                      >
                        {tokenBeingAdded === token.symbol
                          ? `Adding ${token.symbol}...`
                          : `Import ${token.symbol}`}
                      </button>
                    ))
                  ) : (
                    <p className={styles.setupNote}>
                      Connect a supported network to see its available payment
                      tokens.
                    </p>
                  )}
                  <button
                    type="button"
                    className={styles.secondaryButton}
                    onClick={continueSetup}
                  >
                    Continue
                  </button>
                </>
              )}
              {step.id === 'funds' && (
                <>
                  {fundingLinks.map((link) => (
                    <a
                      key={link.label}
                      className={styles.secondaryButton}
                      href={link.url}
                      target="_blank"
                      rel="noopener noreferrer"
                    >
                      {link.label} <span aria-hidden="true">{'\u2197'}</span>
                    </a>
                  ))}
                  <button
                    type="button"
                    className={styles.secondaryButton}
                    onClick={continueSetup}
                  >
                    Continue
                  </button>
                </>
              )}
              {step.id === 'ssi' && (
                <>
                  <div className={styles.onboardingSsi}>
                    <SsiWallet walletRequiredMessage="Connect your wallet before configuring SSI" />
                  </div>
                  <button
                    type="button"
                    className={styles.secondaryButton}
                    onClick={continueSetup}
                  >
                    Continue
                  </button>
                </>
              )}
              {step.id === 'ready' && (
                <Link className={styles.primaryButton} href={catalogueUrl}>
                  Explore the Catalogue
                </Link>
              )}
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}

function Standards(): ReactElement {
  const { standards } = content
  if (!standards?.items?.length) return null

  return (
    <section className={styles.standards}>
      <div className={styles.sectionContainer}>
        <div className={styles.sectionHeading}>
          <h2>{standards.title}</h2>
          <span />
        </div>
        <div className={styles.standardsGrid}>
          {standards.items.map((standard) => (
            <article className={styles.standardCard} key={standard.title}>
              <span className={styles.standardIcon}>
                <Icon name={standard.icon} />
              </span>
              <h3>{standard.title}</h3>
              <p>{standard.copy}</p>
            </article>
          ))}
        </div>
      </div>
    </section>
  )
}

function ComputeToData(): ReactElement {
  const { compute } = content
  if (!compute) return null

  return (
    <section className={styles.computeSection}>
      <div
        className={`${styles.sectionContainer} ${styles.computeGrid}${
          compute.image ? '' : ` ${styles.singleColumn}`
        }`}
      >
        <div className={styles.computeContent}>
          {compute.badge && (
            <div className={styles.securityBadge}>
              <Icon name="security" />
              {compute.badge}
            </div>
          )}
          <h2>{compute.title}</h2>
          <p>{compute.copy}</p>
          {compute.checks?.length ? (
            <ul className={styles.checkList}>
              {compute.checks.map((check) => (
                <li key={check}>
                  <Icon name="check" />
                  <span>{check}</span>
                </li>
              ))}
            </ul>
          ) : null}
        </div>
        {compute.image && (
          <div className={styles.computeImageFrame}>
            <img src={compute.image} alt={compute.imageAlt || ''} />
          </div>
        )}
      </div>
    </section>
  )
}

function Vision(): ReactElement {
  const { vision } = content
  if (!vision) return null

  return (
    <section className={styles.visionSection}>
      <div
        className={`${styles.sectionContainer} ${styles.visionGrid}${
          vision.image ? '' : ` ${styles.singleColumn}`
        }`}
      >
        {vision.image && (
          <div className={styles.visionImageFrame}>
            <img src={vision.image} alt={vision.imageAlt || ''} />
          </div>
        )}
        <div className={styles.visionContent}>
          {vision.eyebrow && (
            <span className={styles.eyebrow}>{vision.eyebrow}</span>
          )}
          <h2>{vision.title}</h2>
          {vision.lead && <p className={styles.visionLead}>{vision.lead}</p>}
          {vision.copy && <p>{vision.copy}</p>}
        </div>
      </div>
    </section>
  )
}

function TrustFramework(): ReactElement {
  const { trust } = content
  if (!trust) return null

  return (
    <section className={styles.trustSection}>
      <div className={`${styles.sectionContainer} ${styles.trustInner}`}>
        <p>{trust.title}</p>
        <div className={styles.trustMarks}>
          {trust.image && (
            <span className={styles.lighthouseMark}>
              <img
                src={trust.image}
                alt={trust.imageAlt || ''}
                width={trust.imageWidth}
                height={trust.imageHeight}
              />
            </span>
          )}
          {trust.marks?.map((mark) => (
            <span
              key={mark.label}
              className={
                mark.variant === 'ocean' ? styles.oceanMark : undefined
              }
            >
              {mark.icon ? <Icon name={mark.icon} /> : null}
              {mark.icon ? ` ${mark.label}` : mark.label}
            </span>
          ))}
        </div>
      </div>
    </section>
  )
}

export default function EmpowerHome(): ReactElement {
  return (
    <div className={styles.empowerHome}>
      <EmpowerHeader />
      <Hero />
      <QuickStart />
      <Standards />
      <ComputeToData />
      <Vision />
      <TrustFramework />
    </div>
  )
}
