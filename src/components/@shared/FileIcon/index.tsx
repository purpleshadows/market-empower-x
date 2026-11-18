import { ReactElement } from 'react'
import { filesize } from 'filesize'
import cleanupContentType from '@utils/cleanupContentType'
import styles from './index.module.css'
import Loader from '@shared/atoms/Loader'
import { FileInfo } from '@oceanprotocol/lib'
import { useI18n } from '@context/I18n'

function LoaderArea() {
  return (
    <div className={styles.loaderWrap}>
      <Loader />
    </div>
  )
}

export default function FileIcon({
  file,
  isAccountWhitelisted,
  className,
  small,
  isLoading
}: {
  file: FileInfo
  isAccountWhitelisted: boolean
  className?: string
  small?: boolean
  isLoading?: boolean
}): ReactElement {
  const { t } = useI18n()
  const styleClasses = `${styles.file} ${small ? styles.small : ''} ${
    className || ''
  }`

  return (
    <ul className={styleClasses}>
      {!isLoading ? (
        <>
          {isAccountWhitelisted &&
          (file?.contentType || file?.contentLength) ? (
            <>
              <li>{cleanupContentType(file.contentType)}</li>
              <li>
                {file.contentLength && file.contentLength !== '0'
                  ? filesize(Number(file.contentLength)).toString()
                  : ''}
              </li>
              <li>
                {file.type === 'smartcontract'
                  ? t('smart\ncontract')
                  : file.type}
              </li>
            </>
          ) : (
            <li className={styles.empty}>{t('No file info available')}</li>
          )}
        </>
      ) : (
        <LoaderArea />
      )}
    </ul>
  )
}
