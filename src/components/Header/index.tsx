import { ReactElement } from 'react'
import { useMarketMetadata } from '@context/MarketMetadata'
import type { SiteContent } from '@context/MarketMetadata/_types'
import EmpowerHeader from './EmpowerHeader'
import Menu from './Menu'

export default function Header(): ReactElement {
  const { siteContent } = useMarketMetadata()
  // Brands opt into the designed chrome via site.json "layout": "designed".
  const isDesigned =
    (siteContent as SiteContent & { layout?: string })?.layout === 'designed'

  if (isDesigned) return <EmpowerHeader />

  return (
    <header>
      <Menu />
    </header>
  )
}
