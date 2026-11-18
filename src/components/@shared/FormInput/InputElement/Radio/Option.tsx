import styles from './Option.module.css'
import { ipfsGateway } from 'app.config.cjs'
import { IpfsRemoteSource } from '@components/@shared/IpfsRemoteSource'
import { useI18n } from '@context/I18n'

export default function Option({
  option,
  prefix,
  postfix,
  action
}: {
  option: string
  prefix?: string
  postfix?: string
  action?: string
}) {
  const { t } = useI18n()
  let ipfsMirror = null
  if (action && action.startsWith(ipfsGateway)) {
    const ipfsCid = action.slice(ipfsGateway.length + 1) // +1 for the slash
    ipfsMirror = { type: 'ipfs', ipfsCid }
  }

  return (
    <>
      {prefix && `${prefix} `}
      {ipfsMirror ? (
        <IpfsRemoteSource
          noDocumentLabel={t('No license document available')}
          remoteSource={ipfsMirror}
          name={t('License Terms')}
          className={styles.inlineAction}
        />
      ) : action ? (
        <a
          href={action}
          target="_blank"
          rel="noopener noreferrer"
          className={styles.actionButton}
        >
          {option}
        </a>
      ) : (
        <>{option}</>
      )}
      {postfix && ` ${postfix}`}
    </>
  )
}
