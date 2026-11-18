import { ReactElement } from 'react'
import MetaItem from './MetaItem'
import styles from './MetaFull.module.css'
import Publisher from '@shared/Publisher'
import { useAsset } from '@context/Asset'
import { Asset } from 'src/@types/Asset'
import { IpfsRemoteSource } from '@components/@shared/IpfsRemoteSource'
import Label from '@components/@shared/FormInput/Label'
import { assetStateToString } from '@utils/assetState'
import { safeExternalWebUrl } from '@utils/url'
import AdditionalLicenseFiles from './AdditionalLicenseFiles'
import MetaLinks from './MetaLinks'
import TruncatedMetaValue from './TruncatedMetaValue'
import { assetStateLabel } from './assetStateLabel'
import { useI18n } from '@context/I18n'

export default function MetaFull({ ddo }: { ddo: Asset }): ReactElement {
  const { t } = useI18n()
  const { isInPurgatory, assetState, asset } = useAsset()
  const credentialSubject = ddo?.credentialSubject
  const metadata = credentialSubject?.metadata
  const license = credentialSubject?.license || metadata?.license
  const primaryLicenseDocument = license?.licenseDocuments?.[0]
  const primaryLicenseMirror = primaryLicenseDocument?.mirrors?.[0]
  const oeNode = credentialSubject?.services?.[0]?.serviceEndpoint
  const datatokenAddress =
    ddo?.indexedMetadata?.stats?.[0]?.datatokenAddress ||
    credentialSubject?.datatokens?.[0]?.address
  const algorithmContainer = metadata?.algorithm?.container
  const dockerImage =
    algorithmContainer?.image && algorithmContainer?.tag
      ? `${algorithmContainer.image}:${algorithmContainer.tag}`
      : undefined

  const effectiveAssetState =
    assetState ||
    (ddo?.indexedMetadata?.nft?.state !== undefined
      ? assetStateToString(ddo.indexedMetadata.nft.state)
      : 'Active')

  const paymentCollector = asset?.accessDetails?.[0]?.paymentCollector
  const publisherDid = ddo?.issuer

  return ddo ? (
    <>
      <div className={styles.didContainer}>
        <MetaItem
          title="DID"
          content={<TruncatedMetaValue value={ddo.id} start={12} end={8} />}
        />
      </div>

      <div className={styles.metaFull}>
        {!isInPurgatory && metadata?.author && (
          <span className={styles.dataAuther}>
            <MetaItem title={t('Data Author')} content={metadata.author} />
          </span>
        )}
        {metadata?.copyrightHolder && (
          <MetaItem
            title={t('Copyright Holder')}
            content={metadata.copyrightHolder}
          />
        )}
        {metadata?.providedBy && (
          <MetaItem
            title={t('Provided By')}
            content={
              <a
                href={safeExternalWebUrl(metadata.providedBy)}
                target="_blank"
                rel="noreferrer"
              >
                {metadata.providedBy}
              </a>
            }
          />
        )}
        <MetaItem
          title={t('Owner')}
          content={<Publisher account={ddo?.indexedMetadata?.nft?.owner} />}
        />
        {publisherDid && (
          <MetaItem
            title={t('Publisher DID')}
            content={
              <TruncatedMetaValue value={publisherDid} start={12} end={12} />
            }
          />
        )}
        {effectiveAssetState !== 'Active' && (
          <MetaItem
            title={t('Asset State')}
            content={assetStateLabel(effectiveAssetState)}
          />
        )}
        {paymentCollector &&
          paymentCollector !== ddo?.indexedMetadata?.nft?.owner && (
            <MetaItem
              title={t('Revenue Sent To')}
              content={<Publisher account={paymentCollector} />}
            />
          )}
        {metadata?.type === 'algorithm' && dockerImage && (
          <MetaItem title={t('Docker Image')} content={dockerImage} />
        )}
      </div>

      <MetaLinks links={ddo?.credentialSubject?.metadata?.links} />

      <div className={styles.licenseRow}>
        <Label htmlFor="license">
          <span className={styles.licenceTitle}>{t('License')}</span>
        </Label>
        {primaryLicenseMirror?.type === 'url' && primaryLicenseMirror?.url ? (
          <a
            target="_blank"
            href={safeExternalWebUrl(primaryLicenseMirror.url)}
            rel="noreferrer"
          >
            {primaryLicenseDocument.name}
          </a>
        ) : (
          <IpfsRemoteSource
            noDocumentLabel={t('No license document available')}
            remoteSource={primaryLicenseMirror}
            name={primaryLicenseDocument?.name}
          />
        )}
        <AdditionalLicenseFiles licenseDocuments={license?.licenseDocuments} />
        <MetaItem title={t('OE Node')} content={oeNode || t('Not available')} />
      </div>
    </>
  ) : null
}
