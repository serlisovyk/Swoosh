import { Heading } from '@swoosh/ui'
import { readEnv } from '@/shared/config'
import {
  cutText,
  toSearchAddress,
  toShownTexts,
  toShownTitle,
} from '../../utils'
import {
  DESCRIPTION_ADVICE_LENGTH,
  PREVIEW_HEADING_ID,
  TITLE_ADVICE_LENGTH,
} from '../../constants'
import type { SearchPreviewProps } from '../../types'
import styles from './search-preview.module.css'

export function SearchPreview({ page, ...typed }: SearchPreviewProps) {
  const { webUrl } = readEnv()

  const { title, description } = toShownTexts(page, typed)

  const address = toSearchAddress(webUrl, page)
  const shownTitle = toShownTitle(page, title)

  return (
    <section aria-labelledby={PREVIEW_HEADING_ID} className={styles.preview}>
      <Heading level={2} id={PREVIEW_HEADING_ID} className={styles.heading}>
        How it may look in Google
      </Heading>
      <div className={styles.result}>
        <p className={styles.address}>{address}</p>
        <p className={styles.title}>
          {cutText(shownTitle, TITLE_ADVICE_LENGTH)}
        </p>
        <p className={styles.description}>
          {cutText(description, DESCRIPTION_ADVICE_LENGTH)}
        </p>
      </div>
    </section>
  )
}
