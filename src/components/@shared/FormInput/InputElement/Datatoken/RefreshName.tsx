import { ReactElement } from 'react'
import styles from './RefreshName.module.css'
import Button from '@shared/atoms/Button'
import Refresh from '@images/refresh.svg'
import { useI18n } from '@context/I18n'

export default function RefreshName({
  generateName
}: {
  generateName: () => void
}): ReactElement {
  const { t } = useI18n()
  return (
    <Button
      style="text"
      size="small"
      className={styles.refresh}
      title={t('Generate new name & symbol')}
      onClick={(e) => {
        e.preventDefault()
        generateName()
      }}
    >
      <Refresh />
    </Button>
  )
}
