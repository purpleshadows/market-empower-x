import { ReactElement } from 'react'
import ReactPaginate from 'react-paginate'
import styles from './index.module.css'
import { PaginationProps } from './_types'
import usePagination from './usePagination'
import { useI18n } from '@context/I18n'

export default function Pagination({
  totalPages,
  currentPage,
  rowsPerPage,
  rowCount,
  onChangePage
}: PaginationProps): ReactElement {
  const { t } = useI18n()
  const {
    changePage,
    displayedPageCount,
    isFirstPage,
    isLastPage,
    selectedPage,
    shouldRenderPagination,
    smallViewport
  } = usePagination({
    currentPage,
    onChangePage,
    rowCount,
    rowsPerPage,
    totalPages
  })

  return shouldRenderPagination ? (
    <div className={styles.paginationWrapper}>
      <button
        type="button"
        className={styles.control}
        onClick={() => changePage(0)}
        disabled={isFirstPage}
        aria-label={t('First page')}
      >
        {'<<'}
      </button>

      <button
        type="button"
        className={styles.control}
        onClick={() => changePage(selectedPage - 1)}
        disabled={isFirstPage}
        aria-label={t('Previous page')}
      >
        {'<'}
      </button>

      <ReactPaginate
        pageCount={displayedPageCount}
        forcePage={selectedPage}
        marginPagesDisplayed={smallViewport ? 0 : 1}
        pageRangeDisplayed={smallViewport ? 2 : 6}
        onPageChange={(data) => changePage(data.selected)}
        disableInitialCallback
        previousLabel={null}
        nextLabel={null}
        breakLabel="..."
        previousAriaLabel={t('Previous page')}
        nextAriaLabel={t('Next page')}
        ariaLabelBuilder={(page, selected) =>
          selected
            ? t('Page {page} is your current page', { page })
            : t('Page {page}', { page })
        }
        breakAriaLabels={{
          forward: t('Jump forward'),
          backward: t('Jump backward')
        }}
        containerClassName={styles.pagination}
        pageLinkClassName={styles.number}
        activeLinkClassName={styles.current}
        previousClassName={styles.hiddenControl}
        nextClassName={styles.hiddenControl}
        breakLinkClassName={styles.break}
      />

      <button
        type="button"
        className={styles.control}
        onClick={() => changePage(selectedPage + 1)}
        disabled={isLastPage}
        aria-label={t('Next page')}
      >
        {'>'}
      </button>

      <button
        type="button"
        className={styles.control}
        onClick={() => changePage(displayedPageCount - 1)}
        disabled={isLastPage}
        aria-label={t('Last page')}
      >
        {'>>'}
      </button>
    </div>
  ) : null
}
