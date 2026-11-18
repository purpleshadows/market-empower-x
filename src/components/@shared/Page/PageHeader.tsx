import { ReactElement } from 'react'
import classNames from 'classnames/bind'
import styles from './PageHeader.module.css'
import Markdown from '@shared/Markdown'
import SearchBar from '@components/Header/SearchBar'
import { useI18n } from '@context/I18n'

const cx = classNames.bind(styles)

export default function PageHeader({
  title,
  center,
  description,
  isHome,
  showSearch,
  isExtended
}: {
  title?: string | ReactElement
  center?: boolean
  description?: string
  isHome?: boolean
  showSearch?: boolean
  isExtended?: boolean
}): ReactElement {
  const { t } = useI18n()
  const styleClasses = cx({
    header: true,
    center
  })

  return (
    <header className={cx(styleClasses, isExtended && styles.headerExtended)}>
      {isHome ? (
        <div className={styles.homeTitleContainer}>
          <h1 className={styles.title}>{title}</h1>
          {description && (
            <Markdown text={description} className={styles.subtitle} />
          )}
        </div>
      ) : (
        <h1 className={styles.title}>{title}</h1>
      )}
      {description && !isHome && (
        <Markdown text={description} className={styles.description} />
      )}
      {showSearch && (
        <div className={styles.search}>
          <SearchBar placeholder={t('Search for service offerings')} />
        </div>
      )}
    </header>
  )
}
