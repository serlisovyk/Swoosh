import { readEnv } from '@/shared/config'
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
  const { webUrl } = readEnv()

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
          <a
            href={`${webUrl}/products/${product.slug}`}
            className={styles.link}
            target="_blank"
            rel="noreferrer"
          >
            Open on the site
          </a>
        </p>
      )}
    </>
  )
}
