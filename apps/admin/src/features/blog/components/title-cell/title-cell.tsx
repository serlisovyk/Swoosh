import { AppLink, Thumbnail } from '@/shared/components'
import { ROUTES } from '@/shared/config'
import type { ArticleCellProps } from '../../types'
import styles from './title-cell.module.css'

export function TitleCell({ article }: ArticleCellProps) {
  const { id, title, cover } = article

  return (
    <div className={styles.article}>
      <Thumbnail url={cover?.sizes[0]?.url} />
      <AppLink href={ROUTES.ARTICLE(id)} className={styles.link}>
        {title}
      </AppLink>
    </div>
  )
}
