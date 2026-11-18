import { ReactElement, useEffect } from 'react'
import router, { useRouter } from 'next/router'
import Login from '../../../components/Auth/Login'
import Page from '../../../components/@shared/Page'
import type { AuthFeature, AuthTab } from '../../../components/Auth/constants'
import { authConfig } from '../../../config/auth.config'
import { useI18n } from '@context/I18n'
import loginContent from '../../../../content/auth/login.json'

export default function AuthLogin(): ReactElement {
  const pageRouter = useRouter()
  const { tc } = useI18n()
  const { title, description, features } = tc(loginContent)
  const typedFeatures = features as AuthFeature[]
  const initialTab =
    pageRouter.query.tab === 'signup'
      ? ('signup' as AuthTab)
      : ('login' as AuthTab)

  useEffect(() => {
    if (!authConfig.enabled) {
      pageRouter.replace('/')
    }
  }, [pageRouter])

  if (!authConfig.enabled) return null

  return (
    <Page
      title={title}
      description={description}
      uri={router.route}
      noPageHeader
      fullWidth
    >
      <Login
        content={{ title, description, features: typedFeatures }}
        initialTab={initialTab}
      />
    </Page>
  )
}
