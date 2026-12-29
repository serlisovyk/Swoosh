import { readEnv } from '@/shared/config'
import type { CategoryNameProps } from '../../types'
import styles from './category-name.module.css'

export function CategoryName({ category: { name, slug } }: CategoryNameProps) {
  const { webUrl } = readEnv()

  return (
    <a
      href={`${webUrl}/catalog?category=${slug}`}
      target="_blank"
      rel="noreferrer"
      className={styles.link}
    >
      {name}
    </a>
  )
}
