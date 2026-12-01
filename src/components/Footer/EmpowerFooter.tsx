import { ReactElement } from 'react'
import Link from 'next/link'
import { useUserPreferences } from '@context/UserPreferences'
import chrome from '../../../content/brand/chrome.json'
import styles from './EmpowerFooter.module.css'

interface ChromeFooterLink {
  label: string
  href: string
  external: boolean
  action?: string
}

interface ChromeFooterColumn {
  title: string
  links: ChromeFooterLink[]
}

interface ChromeSocialLink {
  label: string
  href: string
  icon: string
}

interface ChromeFooter {
  logo: { src: string; alt: string }
  homeLabel: string
  blurb: string
  columns: ChromeFooterColumn[]
  copyrightHolder: string
  socialLabel: string
  social: ChromeSocialLink[]
}

// content/brand/chrome.json is swapped per brand by scripts/apply-brand.cjs
// (brands/<brand>/content/brand/chrome.json).
const { footer }: { footer: ChromeFooter } = chrome

function SocialIcon({ icon }: { icon: string }): ReactElement {
  if (icon === 'mail')
    return (
      <svg viewBox="0 0 24 24" aria-hidden="true">
        <rect x="3" y="5" width="18" height="14" />
        <path d="m3 7 9 6 9-6" />
      </svg>
    )

  return (
    <svg viewBox="0 0 24 24" aria-hidden="true">
      <circle cx="12" cy="12" r="9" />
      <path d="M3 12h18M12 3a15 15 0 0 1 0 18M12 3a15 15 0 0 0 0 18" />
    </svg>
  )
}

export default function EmpowerFooter(): ReactElement {
  const { setShowPPC } = useUserPreferences()

  function renderLink(link: ChromeFooterLink): ReactElement {
    if (link.external)
      return (
        <a
          key={`${link.label}-${link.href}`}
          href={link.href}
          target="_blank"
          rel="noreferrer"
        >
          {link.label}
        </a>
      )

    if (link.action === 'cookieSettings')
      return (
        <Link
          key={`${link.label}-${link.href}`}
          href={link.href}
          onClick={() => setShowPPC(true)}
        >
          {link.label}
        </Link>
      )

    return (
      <Link key={`${link.label}-${link.href}`} href={link.href}>
        {link.label}
      </Link>
    )
  }

  return (
    <footer className={styles.footer}>
      <div className={styles.grid}>
        <div className={styles.brandColumn}>
          <Link href="/" aria-label={footer.homeLabel}>
            <img
              src={footer.logo.src}
              alt={footer.logo.alt}
              className={styles.logo}
            />
          </Link>
          <p>{footer.blurb}</p>
        </div>
        {footer.columns.map((column) => (
          <div key={column.title} className={styles.column}>
            <h2>{column.title}</h2>
            {column.links.map(renderLink)}
          </div>
        ))}
      </div>
      <div className={styles.bottomBar}>
        <p>
          © {new Date().getFullYear()} {footer.copyrightHolder}. All rights
          reserved.
          {process.env.NEXT_PUBLIC_APP_VERSION &&
            ` · v${process.env.NEXT_PUBLIC_APP_VERSION}`}
        </p>
        <div className={styles.socialLinks} aria-label={footer.socialLabel}>
          {footer.social.map((social) => {
            const isMail = social.href.startsWith('mailto:')
            return (
              <a
                key={social.label}
                href={social.href}
                target={isMail ? undefined : '_blank'}
                rel={isMail ? undefined : 'noreferrer'}
                aria-label={social.label}
              >
                <SocialIcon icon={social.icon} />
              </a>
            )
          })}
        </div>
      </div>
    </footer>
  )
}
