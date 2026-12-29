import type { ComponentProps } from 'react'
import type { Select } from '@swoosh/ui'
import type { JournalQuery, JournalSection } from '@/shared/graphql/generated'
import type { FilterOption, ListChanges } from '@/shared/list'

export type JournalRow = JournalQuery['journal']['items'][number]

export type JournalRowChange = Omit<JournalRow['changes'][number], '__typename'>

export type FilterOptions = ComponentProps<typeof Select>['options']

export interface RequestSubject {
  noun: string
  toPath?: (id: string) => string
}

export interface ShownAuthor {
  name: string
}

export interface SubjectLink {
  label: string
  href: string | undefined
}

export interface SectionOption extends FilterOption {
  section: JournalSection | undefined
}

export interface JournalAddress {
  section: string
  author: string
}

export interface ChangeListProps {
  changes: JournalRowChange[]
}

export interface JournalEntryProps {
  entry: JournalRow
}

export interface JournalToolbarProps {
  address: JournalAddress
  sectionOptions: SectionOption[]
  authorOptions: FilterOptions
  onChange: (changes: ListChanges) => void
}

export interface SubjectHistoryProps {
  subjectId: string
}
