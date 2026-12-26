import Link from 'next/link'
import { Pagination } from '@swoosh/ui'
import { ProductGrid } from '@/features/products'
import { formatProductCount, getCatalogHref, hasFilters } from '../../utils'
import type { CatalogResultsProps } from '../../types'
import { CatalogSort } from '../catalog-sort'
import { PageSizes } from '../page-sizes'
import { NothingMatches } from './nothing-matches'
import { PastLastPage } from './past-last-page'
import styles from './catalog-results.module.css'

export function CatalogResults({ address, products }: CatalogResultsProps) {
  if (!products) {
    return (
      <p className={styles.message} role="alert">
        The products could not be loaded.
      </p>
    )
  }

  if (products.total === 0 && hasFilters(address)) {
    return <NothingMatches address={address} />
  }

  if (products.total === 0) {
    return <p className={styles.message}>No products here yet.</p>
  }

  if (products.items.length === 0) return <PastLastPage address={address} />

  const shown = `Shown ${products.items.length} of ${formatProductCount(products.total)}`
  const totalPages = Math.ceil(products.total / address.pageSize)

  return (
    <>
      <div className={styles.toolbar}>
        <p className={styles.shown}>{shown}</p>
        <div className={styles.controls}>
          <PageSizes address={address} />
          <CatalogSort />
        </div>
      </div>
      <ProductGrid products={products.items} isFirstRowEager />
      <Pagination
        as={Link}
        currentPage={address.page}
        totalPages={totalPages}
        getHref={(page) => getCatalogHref({ ...address, page })}
        className={styles.pagination}
      />
    </>
  )
}
