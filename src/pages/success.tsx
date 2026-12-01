import { ReactElement } from 'react'
import Page from '@shared/Page'
import Head from 'next/head'
import Button from '@shared/atoms/Button'
import { useRouter } from 'next/router'

// Landing page for a successful SSI credential presentation. Legacy: the shared
// SSI stack (deploy/ssi) now sets WALTID_SUCCESS_REDIRECT_URL to the neutral
// https://wallet.zdevutils.com/verification/success page, because one policy
// server serves every marketplace on the node. Kept for older sessions and for
// deployments that still point the redirect here. The marketplace itself never
// opens this URL (it reads the redirect back from the wallet API), so the page
// is only a friendly confirmation. The `id` query param carries the
// verification session id.
export default function VerificationSuccess(): ReactElement {
  const router = useRouter()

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
        title="Verification Successful"
        description="Your credential was verified. You can return to the marketplace to continue with your download."
        uri={router.route}
        headerCenter
      >
        <Button style="primary" to="/">
          Back to Marketplace
        </Button>
      </Page>
    </>
  )
}
