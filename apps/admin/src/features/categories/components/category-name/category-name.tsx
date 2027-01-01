import { SiteLink } from '@/shared/components'
import type { CategoryNameProps } from '../../types'
import styles from './category-name.module.css'

export function CategoryName({ category }: CategoryNameProps) {
  const { name, slug } = category

  return (
    <SiteLink path={`/catalog?category=${slug}`} className={styles.link}>
      {name}
    </SiteLink>
  )
}
