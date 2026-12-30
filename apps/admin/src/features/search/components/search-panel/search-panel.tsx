import { useRef } from 'react'
import { SEARCH_TEXT_MAX_LENGTH } from '@swoosh/shared'
import { Input, LoadFailure, Skeleton } from '@swoosh/ui'
import { useSearchPanel } from '../../hooks'
import { toOptionId } from '../../utils'
import {
  PLACEHOLDERS,
  SEARCH_FIELD_LABEL,
  SKELETON_KEYS,
} from '../../constants'
import type { SearchPanelProps } from '../../types'
import { SearchResults } from '../search-results'
import styles from './search-panel.module.css'

export function SearchPanel(props: SearchPanelProps) {
  const { viewer, onClose } = props

  const fieldRef = useRef<HTMLInputElement>(null)

  const {
    listId,
    typedText,
    type,
    groups,
    hasResults,
    status,
    isSearching,
    errorMessage,
    retry,
    chosen,
    choose,
    handleKeyDown,
  } = useSearchPanel(props)

  async function handleRetry() {
    fieldRef.current?.focus()
    await retry()
  }

  return (
    <div className={styles.panel}>
      <Input
        ref={fieldRef}
        label={SEARCH_FIELD_LABEL}
        placeholder={PLACEHOLDERS[viewer]}
        value={typedText}
        maxLength={SEARCH_TEXT_MAX_LENGTH}
        autoComplete="off"
        spellCheck={false}
        enterKeyHint="search"
        role="combobox"
        aria-autocomplete="list"
        aria-expanded={hasResults}
        aria-controls={hasResults ? listId : undefined}
        aria-activedescendant={chosen && toOptionId(listId, chosen.id)}
        data-autofocus
        onChange={(event) => type(event.target.value)}
        onKeyDown={handleKeyDown}
      />
      <div className={styles.found}>
        <output
          className={status.isShown ? styles.message : styles.announcement}
        >
          {status.message}
        </output>
        {isSearching &&
          SKELETON_KEYS.map((key) => (
            <Skeleton key={key} className={styles.skeleton} />
          ))}
        {errorMessage && (
          <LoadFailure message={errorMessage} onRetry={handleRetry} />
        )}
        {hasResults && (
          <SearchResults
            listId={listId}
            groups={groups}
            activeId={chosen?.id}
            onActivate={choose}
            onFollow={onClose}
          />
        )}
      </div>
    </div>
  )
}
