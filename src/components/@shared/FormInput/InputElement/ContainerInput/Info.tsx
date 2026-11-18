import { ReactElement } from 'react'
import styles from './Info.module.css'
import { useI18n } from '@context/I18n'

export default function ImageInfo({
  image,
  tag,
  valid,
  handleClose
}: {
  image: string
  tag: string
  valid: boolean
  handleClose(): void
}): ReactElement {
  const { t } = useI18n()
  const displayText = valid
    ? t('✓ Image found, container checksum automatically added!')
    : t(
        'x Container checksum could not be fetched automatically, please add it manually'
      )
  return (
    <div className={styles.info}>
      <h3 className={styles.contianer}>
        {t('Image: {image} Tag: {tag}', { image, tag })}
      </h3>
      <ul>
        <li className={valid ? styles.success : styles.error}>{displayText}</li>
      </ul>
      <button className={styles.removeButton} onClick={handleClose}>
        &times;
      </button>
    </div>
  )
}
