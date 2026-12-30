import { toOptionId } from '../../../utils'
import type { SearchResultGroupProps } from '../../../types'
import { SearchResultItem } from '../search-result-item'
import styles from './search-result-group.module.css'

export function SearchResultGroup({ group, ...list }: SearchResultGroupProps) {
  const { key, heading, results } = group

  const headingId = toOptionId(list.listId, key)

  return (
    <div role="group" aria-labelledby={headingId}>
      <p id={headingId} role="presentation" className={styles.heading}>
        {heading}
      </p>
      {results.map((result) => (
        <SearchResultItem key={result.id} result={result} {...list} />
      ))}
    </div>
  )
}
