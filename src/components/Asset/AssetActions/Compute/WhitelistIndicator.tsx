import { accountTruncate } from '@utils/wallet'
import { Badge } from '@components/@shared/VerifiedBadge'
import classNames from 'classnames/bind'
import styles from './WhitelistIndicator.module.css'
import { useI18n } from '@context/I18n'

const cx = classNames.bind(styles)

export default function WhitelistIndicator({
  accountId,
  isAccountIdWhitelisted,
  minimal
}: {
  accountId: string
  isAccountIdWhitelisted: boolean
  minimal?: boolean
}) {
  const { t } = useI18n()
  const styleClasses = cx({
    container: true,
    minimal
  })

  return (
    <div className={styleClasses}>
      <Badge
        isValid={isAccountIdWhitelisted}
        verifiedService={
          isAccountIdWhitelisted
            ? t('Web3 address verification passed')
            : t('Access denied for web3 address')
        }
        className={styles.whitelistBadge}
      />
      {!isAccountIdWhitelisted && (
        <p className={styles.invalidAddressMessage}>
          {t(
            'The address {address} is not allowed to access this asset. Please, connect with a different account and try again.',
            { address: accountTruncate(accountId) }
          )}
        </p>
      )}
    </div>
  )
}
