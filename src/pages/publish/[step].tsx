import { ReactElement } from 'react'
import Publish from '../../components/Publish'
import Page from '@shared/Page'
import content from '../../../content/publish/index.json'
import router from 'next/router'
import { useI18n } from '@context/I18n'

export default function PagePublish(): ReactElement {
  const { tc } = useI18n()
  const pageContent = tc(content)
  const { title, description } = pageContent

  return (
    <Page
      title={title}
      description={description}
      uri={router.route}
      noPageHeader
    >
      <Publish content={pageContent} />
    </Page>
  )
}
