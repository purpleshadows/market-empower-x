import gdprContent from '../../content/gdpr.json'
import { useMemo } from 'react'
import { useI18n } from '@context/I18n'
import {
  ANALYTICS_CONSENT_COOKIE,
  isAnalyticsConfigured
} from '@utils/analytics'

export interface UseGdprMetadata {
  title: string
  text: string
  analyticsText?: string
  accept: string
  reject: string
  close: string
  save?: string
  configure: string
  manageIntro?: string
  essential?: {
    title: string
    desc: string
  }
  placeholder?: string
  optionalCookies?: {
    title: string
    desc: string
    cookieName: string
  }[]
}

export function useGdprMetadata(): UseGdprMetadata {
  const { t, tc } = useI18n()
  const analyticsConfigured = isAnalyticsConfigured()
  const optionalCookies = useMemo(
    () =>
      (gdprContent.optionalCookies || [])
        .filter(
          (cookie) =>
            cookie.cookieName !== ANALYTICS_CONSENT_COOKIE ||
            analyticsConfigured
        )
        // cookieName is an identifier: only the title and text are translated
        .map((cookie) => ({
          ...cookie,
          title: t(cookie.title),
          desc: t(cookie.desc)
        })),
    [analyticsConfigured, t]
  )
  const texts = useMemo(() => tc(gdprContent), [tc])

  return { ...texts, optionalCookies }
}
