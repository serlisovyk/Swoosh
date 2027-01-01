import type { MouseEvent } from 'react'
import { AppLink } from '@/shared/components'
import { toOptionId } from '../../../utils'
import type { SearchResultItemProps } from '../../../types'
import styles from './search-result-item.module.css'

export function SearchResultItem({
  result,
  listId,
  activeId,
  onActivate,
  onFollow,
}: SearchResultItemProps) {
  const { id, href, title, detail } = result

  function handleClick({ ctrlKey, metaKey, shiftKey }: MouseEvent) {
    const isOpenedAside = ctrlKey || metaKey || shiftKey

    if (!isOpenedAside) onFollow()
  }

  return (
    <AppLink
      id={toOptionId(listId, id)}
      href={href}
      role="option"
      aria-selected={id === activeId}
      tabIndex={-1}
      className={styles.result}
      onClick={handleClick}
      onPointerMove={() => onActivate(id)}
    >
      <span className={styles.title}>{title}</span>
      {detail && <span className={styles.detail}>{detail}</span>}
    </AppLink>
  )
}
