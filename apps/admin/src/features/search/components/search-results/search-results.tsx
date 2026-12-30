import type { SearchResultsProps } from '../../types'
import { SearchResultGroup } from './search-result-group'

export function SearchResults({ groups, ...list }: SearchResultsProps) {
  return (
    <div id={list.listId} role="listbox" aria-label="Results">
      {groups.map((group) => (
        <SearchResultGroup key={group.key} group={group} {...list} />
      ))}
    </div>
  )
}
