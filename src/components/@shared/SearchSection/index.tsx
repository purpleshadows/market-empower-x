import { ReactElement, ChangeEvent } from 'react'
import SearchIcon from '@images/search.svg'
import styles from './index.module.css'
import { useI18n } from '@context/I18n'

interface SearchSectionProps {
  placeholder?: string
  value: string
  onChange: (value: string) => void
  disabled?: boolean
}

export default function SearchSection({
  placeholder,
  value,
  onChange,
  disabled = false
}: SearchSectionProps): ReactElement {
  const { t } = useI18n()
  function handleSearchInput(e: ChangeEvent<HTMLInputElement>) {
    onChange(e.target.value)
  }

  return (
    <div className={styles.searchContainer}>
      <input
        type="search"
        name="search"
        placeholder={placeholder ?? t('Search by title, datatoken, or DID...')}
        value={value}
        onChange={handleSearchInput}
        className={styles.search}
        disabled={disabled}
      />
      <div className={styles.searchButtonContainer}>
        <button
          type="button"
          className={styles.searchButton}
          disabled={disabled}
        >
          <SearchIcon className={styles.searchIcon} />
          <span className={styles.searchButtonText}>{t('Search')}</span>
        </button>
      </div>
    </div>
  )
}
