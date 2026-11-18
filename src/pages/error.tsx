import { ReactElement } from 'react'
import Page from '@shared/Page'
import Head from 'next/head'
import Button from '@shared/atoms/Button'
import { useRouter } from 'next/router'
import { useI18n } from '@context/I18n'

// Landing page for a failed SSI credential presentation. The policy server
// (WALTID_ERROR_REDIRECT_URL) redirects the wallet/browser here when the
// verifier rejects the presentation (missing/invalid/expired credential). The
// `id` query param carries the verification session id.
export default function VerificationError(): ReactElement {
  const router = useRouter()
  const { t } = useI18n()

  return (
    <>
      <Head>
        <style type="text/css">{`
          main {
            text-align: center;
          }
        `}</style>
      </Head>
      <Page
        title={t('Verification Failed')}
        description={t(
          'Your credential could not be verified. Please make sure you hold a valid, unexpired credential and try again from the asset page.'
        )}
        uri={router.route}
        headerCenter
      >
        <Button style="primary" to="/">
          {t('Back to Marketplace')}
        </Button>
      </Page>
    </>
  )
}
