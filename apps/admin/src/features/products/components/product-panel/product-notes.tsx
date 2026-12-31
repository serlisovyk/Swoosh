import { SiteLink } from '@/shared/components'
import { useIsGuest } from '@/shared/session'
import {
  DRAFT_NOTE,
  GUEST_PRODUCT_NOTE,
  GUEST_REASON_ID,
  SITE_DELAY_NOTE,
} from '../../constants'
import type { ProductNotesProps } from '../../types'
import styles from './product-notes.module.css'

export function ProductNotes({ product }: ProductNotesProps) {
  const isGuest = useIsGuest()

  const publishedAt = product?.publishedAt

  return (
    <>
      {isGuest && (
        <p id={GUEST_REASON_ID} className={styles.note}>
          {GUEST_PRODUCT_NOTE}
        </p>
      )}
      <p className={styles.note}>
        {publishedAt ? SITE_DELAY_NOTE : DRAFT_NOTE}
      </p>
      {product && publishedAt && (
        <p>
          <SiteLink path={`/products/${product.slug}`} className={styles.link}>
            Open on the site
          </SiteLink>
        </p>
      )}
    </>
  )
}
