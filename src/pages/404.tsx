import { ReactElement } from 'react'
import Page from '@shared/Page'
import Head from 'next/head'
import Button from '@shared/atoms/Button'
import content from '../../content/pages/404.json'
import { useRouter } from 'next/router'
import { useI18n } from '@context/I18n'

export default function Page404(): ReactElement {
  const router = useRouter()
  const { t, tc } = useI18n()
  // tc() skips 'actions' (links): their titles are translated below.
  const { title, description, actions } = tc(content)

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
        title={title}
        description={description}
        uri={router.route}
        headerCenter
      >
        {actions.map((action: { title: string; url: string }) => (
          <Button style="primary" key={action.title} to={action.url}>
            {t(action.title)}
          </Button>
        ))}
      </Page>
    </>
  )
}
