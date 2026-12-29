import { Input } from '@swoosh/ui'
import { useSearchDraft } from '../../hooks'
import { SEARCH_MAX_LENGTH } from '../../constants'
import type { SearchFieldProps } from '../../types'

export function SearchField({
  value,
  onSearch,
  maxLength = SEARCH_MAX_LENGTH,
  ...inputProps
}: SearchFieldProps) {
  const { text, type } = useSearchDraft(value, onSearch)

  return (
    <Input
      {...inputProps}
      type="search"
      autoComplete="off"
      maxLength={maxLength}
      value={text}
      onChange={(event) => type(event.target.value)}
    />
  )
}
