import { PAGE_SIZES } from '../../constants'
import type { PageSizesProps } from '../../types'
import { PageSizeLink } from './page-size-link'
import styles from './page-sizes.module.css'

export function PageSizes({ address }: PageSizesProps) {
  return (
    <nav className={styles.sizes} aria-label="Products per page">
      <span>Show by:</span>
      <ul className={styles.list}>
        {PAGE_SIZES.map((size) => (
          <li key={size}>
            <PageSizeLink address={address} size={size} />
          </li>
        ))}
      </ul>
    </nav>
  )
}
