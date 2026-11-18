import Publisher from '@shared/Publisher'
import { ReactElement } from 'react'
import styles from './MetaAsset.module.css'
import { AssetExtended } from 'src/@types/AssetExtended'
import { getAssetSourceLabel } from '@utils/assetSource'
import { useI18n } from '@context/I18n'

export default function MetaAsset({
  asset
}: {
  asset: AssetExtended
}): ReactElement {
  const { t } = useI18n()
  const sourceLabel = getAssetSourceLabel(asset)

  return (
    <div className={styles.wrapper}>
      <span className={styles.owner}>
        {t('Owned by')}{' '}
        <Publisher account={asset?.indexedMetadata?.nft?.owner} />
      </span>
      {sourceLabel && (
        <span
          className={styles.sourceBadge}
          data-source={sourceLabel}
          title={t('Provided by {source}', { source: sourceLabel })}
        >
          {sourceLabel}
        </span>
      )}
    </div>
  )
}
