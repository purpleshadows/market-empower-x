import {
  ReactElement,
  ReactNode,
  useCallback,
  useEffect,
  useRef,
  useState
} from 'react'
import IconCopy from '@images/copy.svg'
import { copyTextToClipboard } from '@utils/clipboard'
import styles from './index.module.css'
import { useI18n } from '@context/I18n'

interface CopyIconButtonProps {
  text: string
  variant?: 'inline' | 'pill'
  disabled?: boolean
  copyAriaLabel?: string
  copiedAriaLabel?: string
  copyTitle?: string
  copiedTitle?: string
  showStateLabel?: boolean
  copyLabel?: string
  copiedLabel?: string
  resetAfterMs?: number
  renderStatus?: (copied: boolean) => ReactNode
}

export default function CopyIconButton({
  text,
  variant = 'inline',
  disabled,
  copyAriaLabel,
  copiedAriaLabel,
  copyTitle,
  copiedTitle,
  showStateLabel,
  copyLabel,
  copiedLabel,
  resetAfterMs = 2000,
  renderStatus
}: CopyIconButtonProps): ReactElement {
  const { t } = useI18n()
  const [copied, setCopied] = useState(false)
  const timeoutRef = useRef<number | null>(null)

  const resetCopyState = useCallback(() => {
    if (timeoutRef.current) {
      window.clearTimeout(timeoutRef.current)
    }
    timeoutRef.current = window.setTimeout(() => {
      setCopied(false)
    }, resetAfterMs)
  }, [resetAfterMs])

  const handleCopy = useCallback(async () => {
    const didCopy = await copyTextToClipboard(text)
    if (!didCopy) return
    setCopied(true)
    resetCopyState()
  }, [text, resetCopyState])

  useEffect(() => {
    return () => {
      if (timeoutRef.current) {
        window.clearTimeout(timeoutRef.current)
      }
    }
  }, [])

  const isDisabled = disabled || !text
  const classes = [
    styles.button,
    variant === 'pill' ? styles.pill : styles.inline,
    copied ? styles.copied : '',
    isDisabled ? styles.disabled : ''
  ]
    .filter(Boolean)
    .join(' ')
  const shouldShowStateLabel = showStateLabel ?? variant === 'pill'

  return (
    <button
      type="button"
      title={
        copied
          ? copiedTitle ?? t('Copied')
          : copyTitle ?? t('Copy to clipboard')
      }
      onClick={handleCopy}
      className={classes}
      aria-label={
        copied
          ? copiedAriaLabel ?? t('Copied')
          : copyAriaLabel ?? t('Copy to clipboard')
      }
      disabled={isDisabled}
      data-copied={copied}
    >
      <IconCopy className={styles.icon} />
      {shouldShowStateLabel && (
        <span className={styles.label}>
          {copied ? copiedLabel ?? t('Copied') : copyLabel ?? t('Copy')}
        </span>
      )}
      {renderStatus?.(copied)}
    </button>
  )
}
