import { ReactElement } from 'react'
import { useUserPreferences } from '@context/UserPreferences'
import AssetViewSelector from '@shared/AssetList/AssetViewSelector'
import Label from '@shared/FormInput/Label'
import Tooltip from '@shared/atoms/Tooltip'
import Markdown from '@shared/Markdown'
import styles from './AssetView.module.css'
import { useI18n } from '@context/I18n'

export default function AssetView(): ReactElement {
  const { t } = useI18n()
  const { assetView, setAssetView } = useUserPreferences()

  return (
    <div>
      <Label>
        {t('Asset view layout type')}
        <Tooltip
          content={
            <Markdown
              text={t('Switch between grid and list layout for asset results.')}
            />
          }
        />
      </Label>
      <AssetViewSelector
        activeView={assetView}
        onViewChange={setAssetView}
        className={styles.selector}
      />
    </div>
  )
}
