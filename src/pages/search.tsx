import { ReactElement, useState } from 'react'
import Search from '../components/Search'
import Page from '@shared/Page'
import { accountTruncate } from '@utils/wallet'
import { MAXIMUM_NUMBER_OF_PAGES_WITH_RESULTS } from '@utils/aquarius'
import { useRouter } from 'next/router'
import { isAddress } from 'ethers'
import { useI18n } from '@context/I18n'

export default function PageSearch(): ReactElement {
  const router = useRouter()
  const { t } = useI18n()
  const parsed = router.query
  const { text, owner, tags, categories } = parsed
  const [totalResults, setTotalResults] = useState<number>()
  const [totalPagesNumber, setTotalPagesNumber] = useState<number>()

  const isETHAddress = isAddress(text as string)
  const searchValue =
    (isETHAddress ? accountTruncate(text as string) : text) ||
    tags ||
    categories
  const hasSearchValue = searchValue && searchValue !== ' '
  const title = owner
    ? t('Published by {owner}', { owner: accountTruncate(owner as string) })
    : totalResults === undefined
    ? t('Searching...')
    : hasSearchValue
    ? totalResults === 0
      ? t('No results')
      : totalResults > 1
      ? t('{count} results for {query}', {
          count: totalResults,
          query: String(searchValue)
        })
      : t('{count} result for {query}', {
          count: totalResults,
          query: String(searchValue)
        })
    : t('{count} results', { count: totalResults })

  return (
    <Page
      title={
        totalPagesNumber > MAXIMUM_NUMBER_OF_PAGES_WITH_RESULTS
          ? hasSearchValue
            ? t('>10000 results for {query}', { query: String(searchValue) })
            : t('>10000 results')
          : title
      }
      description={
        totalPagesNumber &&
        totalPagesNumber > MAXIMUM_NUMBER_OF_PAGES_WITH_RESULTS
          ? t(
              '**Results displayed are limited to the first 10k, please refine your search.**'
            )
          : undefined
      }
      uri={router.route}
    >
      <Search
        setTotalResults={setTotalResults}
        setTotalPagesNumber={setTotalPagesNumber}
      />
    </Page>
  )
}
