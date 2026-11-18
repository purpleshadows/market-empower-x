import {
  useState,
  useEffect,
  ChangeEvent,
  FormEvent,
  KeyboardEvent,
  ReactElement,
  useRef
} from 'react'
import type { MouseEvent } from 'react'
import styles from './index.module.css'
import InputElement from '@shared/FormInput/InputElement'

import Features from './Features/Features'
import Upload from '@images/publish.svg'
import SearchLogo from '@images/search.svg'
import Menu from './Menu/Menu'
import { addExistingParamsToUrl } from '../Search/utils'
import { useRouter } from 'next/router'
import { useSearchBarStatus } from '@context/SearchBarStatus'
import { useUserPreferences } from '@context/UserPreferences'
import { useMarketMetadata } from '@context/MarketMetadata'
import { useI18n } from '@context/I18n'
import Container from '@components/@shared/atoms/Container'
import OnboardingSection from '@components/@shared/Onboarding'
import EmpowerHome from './EmpowerHome'
import { isEmpowerBrand } from '@utils/brand'

async function emptySearch() {
  const searchParams = new URLSearchParams(window?.location.href)
  const text = searchParams.get('text')

  if (text !== '' && text !== undefined && text !== null) {
    await addExistingParamsToUrl(location, ['text', 'owner', 'tags'])
  }
}

function HeroSection({
  placeholder,
  initialValue
}: {
  placeholder?: string
  initialValue?: string
}): ReactElement {
  const router = useRouter()
  const { t } = useI18n()
  const { siteContent } = useMarketMetadata()
  const [value, setValue] = useState(initialValue || '')
  const parsed = router.query
  const searchBarRef = useRef<HTMLInputElement>(null)
  const {
    isSearchBarVisible,
    setSearchBarVisible,
    homeSearchBarFocus,
    setHomeSearchBarFocus
  } = useSearchBarStatus()

  useEffect(() => {
    if (parsed?.text || parsed?.owner)
      setValue((parsed?.text || parsed?.owner) as string)
  }, [parsed?.text, parsed?.owner])

  useEffect(() => {
    setSearchBarVisible(false)
    setHomeSearchBarFocus(false)
  }, [setSearchBarVisible, setHomeSearchBarFocus])

  useEffect(() => {
    if (!isSearchBarVisible && !homeSearchBarFocus) return
    if (searchBarRef?.current) {
      searchBarRef.current.focus()
    }
  }, [isSearchBarVisible, homeSearchBarFocus])

  async function startSearch() {
    if (value === '') setValue(' ')

    const urlEncodedValue = encodeURIComponent(value)
    const url = await addExistingParamsToUrl(location, [
      'text',
      'owner',
      'tags'
    ])
    router.push(`${url}&text=${urlEncodedValue}`)
  }

  function handleChange(e: ChangeEvent<HTMLInputElement>) {
    setValue(e.target.value)
    e.target.value === '' && emptySearch()
  }

  async function handleKeyPress(e: KeyboardEvent<HTMLInputElement>) {
    if (e.key === 'Enter') {
      await startSearch()
    }
  }

  async function handleButtonClick(e: FormEvent<HTMLButtonElement>) {
    e.preventDefault()
    await startSearch()
  }
  const handlePublishClick = (event: MouseEvent<HTMLButtonElement>) => {
    event.preventDefault()
    router.push('/publish/1')
  }
  const handleCatalogClick = (event: MouseEvent<HTMLButtonElement>) => {
    event.preventDefault()
    router.push('/search?sort=indexedMetadata.event.block&sortOrder=desc')
  }

  return (
    <section className={styles.hero}>
      <div className={styles.contentContainer}>
        <header>
          <Menu />
        </header>
        <div className={styles.textContent}>
          <h1 className={styles.title}>{siteContent.siteTitle}</h1>
          <div className={styles.subtitle}>
            <p>
              {t(
                'Publish and discover data products inside your own private Ocean-powered dataspace.'
              )}
            </p>
          </div>
          <div className={styles.ctaContainer}>
            <div className={styles.ctaBlock}>
              <h3 className={styles.ctaTitle}>{t('Publish an asset')}</h3>
              <button className={styles.ctaButton} onClick={handlePublishClick}>
                <div className={styles.buttonContent}>
                  <Upload className={styles.uploadIcon} />
                  <span className={styles.buttonText}>{t('Publish')}</span>
                </div>
              </button>
            </div>

            <div className={styles.divider}></div>

            <form
              className={styles.searchBlock}
              autoComplete={!value ? 'off' : 'on'}
            >
              <h3 className={styles.ctaTitle}>{t('Search for data')}</h3>
              <div className={styles.searchContainer}>
                <InputElement
                  ref={searchBarRef}
                  type="search"
                  name="search"
                  placeholder={placeholder || t('Search')}
                  value={value}
                  onChange={handleChange}
                  required
                  size="large"
                  className={styles.searchInput}
                  onKeyPress={handleKeyPress}
                />
                <button
                  onClick={handleButtonClick}
                  className={styles.searchButton}
                >
                  <SearchLogo className={styles.searchIcon} />
                </button>
              </div>
            </form>
            <div className={styles.divider}></div>

            <div className={styles.ctaBlock}>
              <h3 className={styles.ctaTitle}>{t('Go to Catalogue')}</h3>
              <button className={styles.ctaButton} onClick={handleCatalogClick}>
                <div className={styles.buttonContent}>
                  <span className={styles.buttonText}>{t('Catalogue')}</span>
                </div>
              </button>
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}

export default function HomePage(): ReactElement {
  const { showOnboardingModule } = useUserPreferences()

  if (isEmpowerBrand) return <EmpowerHome />

  return (
    <>
      <HeroSection />
      {showOnboardingModule && (
        <>
          <div className={styles.divider}></div>
          <Container>
            <OnboardingSection />
          </Container>
        </>
      )}
      <Features />
    </>
  )
}
