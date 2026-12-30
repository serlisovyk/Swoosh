import { PhotoBlock } from '@/shared/photos'
import { useIsGuest } from '@/shared/session'
import { GUEST_REASON_ID, PHOTOS_BEFORE_DRAFT_NOTE } from '../../constants'
import type { ProductPhotosProps } from '../../types'
import { SectionTitle } from '../section-title'
import styles from './product-photos.module.css'

export function ProductPhotos({ list }: ProductPhotosProps) {
  const isGuest = useIsGuest()

  return (
    <section aria-label="Photos" className={styles.photos}>
      <SectionTitle title="Photos" />
      <PhotoBlock
        list={list}
        unavailableNote={PHOTOS_BEFORE_DRAFT_NOTE}
        disabledReasonId={isGuest ? GUEST_REASON_ID : undefined}
      />
    </section>
  )
}
