import type { CategoryListProps } from '../../types'
import styles from './category-list.module.css'

export function CategoryList({ categories }: CategoryListProps) {
  if (categories.length === 0) return <p>No categories yet.</p>

  return (
    <ul className={styles.list}>
      {categories.map((category) => (
        <li key={category.id}>{category.name}</li>
      ))}
    </ul>
  )
}
