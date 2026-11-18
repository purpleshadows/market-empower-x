import { useUserPreferences } from '@context/UserPreferences'
import { ReactElement } from 'react'
import styles from './Bookmark.module.css'
import BookmarkIcon from '@images/bookmark.svg'
import { useI18n } from '@context/I18n'

export default function Bookmark({
  did,
  className
}: {
  did: string
  className?: string
}): ReactElement {
  const { t } = useI18n()
  const { bookmarks, addBookmark, removeBookmark } = useUserPreferences()
  const isBookmarked = bookmarks && bookmarks?.includes(did)

  function handleBookmark() {
    isBookmarked ? removeBookmark(did) : addBookmark(did)
  }

  return (
    <button
      onClick={handleBookmark}
      className={`${styles.bookmark} ${isBookmarked ? styles.active : ''} ${
        className || ''
      }`}
      data-tooltip={
        isBookmarked
          ? t('Asset is Bookmarked, Click to Remove')
          : t('Click to Add in Bookmarks')
      }
    >
      <BookmarkIcon />
    </button>
  )
}
