import { Heading } from '@swoosh/ui'
import { PhotoBlock } from '@/shared/photos'
import type { ArticleCoverProps } from '../../../types'
import styles from './article-cover.module.css'

export function ArticleCover({ list, disabledReasonId }: ArticleCoverProps) {
  return (
    <section aria-labelledby="cover-heading" className={styles.cover}>
      <Heading level={2} id="cover-heading" className={styles.heading}>
        Cover
      </Heading>
      <PhotoBlock list={list} disabledReasonId={disabledReasonId} />
    </section>
  )
}
