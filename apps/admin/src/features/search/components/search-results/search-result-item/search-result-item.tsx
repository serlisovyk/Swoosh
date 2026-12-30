import type { MouseEvent } from 'react'
import { Link } from 'react-router'
import { toOptionId } from '../../../utils'
import type { SearchResultItemProps } from '../../../types'
import styles from './search-result-item.module.css'

export function SearchResultItem({
  result,
  listId,
  onFollow,
}: SearchResultItemProps) {
  const { id, href, title, detail } = result

  function handleClick({ ctrlKey, metaKey, shiftKey }: MouseEvent) {
    const isOpenedAside = ctrlKey || metaKey || shiftKey

    if (!isOpenedAside) onFollow()
  }

  return (
    <Link
      id={toOptionId(listId, id)}
      to={href}
      role="option"
      aria-selected={false}
      tabIndex={-1}
      className={styles.result}
      onClick={handleClick}
    >
      <span className={styles.title}>{title}</span>
      {detail && <span className={styles.detail}>{detail}</span>}
    </Link>
  )
}
