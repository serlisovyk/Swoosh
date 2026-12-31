import type { ArticlePreviewProps } from '../../types'
import { ArticlePreview } from '../article-preview'
import styles from './preview-sheet.module.css'

export function PreviewSheet(props: ArticlePreviewProps) {
  return (
    <section aria-label="Preview" tabIndex={0} className={styles.sheet}>
      <ArticlePreview {...props} />
    </section>
  )
}
