import type { UserRole } from '@/shared/graphql/generated'
import { ALL_OPTION } from '@/shared/list'
import { JOURNAL_SECTIONS_BY_ROLE, SECTION_LABELS } from '../../constants'
import type { SectionOption } from '../../types'

export function toSectionOptions(role: UserRole | undefined): SectionOption[] {
  const sections = role ? JOURNAL_SECTIONS_BY_ROLE[role] : []

  if (sections.length < 2) return []

  const options = sections.map((section) => ({
    value: section.toLowerCase(),
    label: SECTION_LABELS[section],
    section,
  }))

  return [{ ...ALL_OPTION, section: undefined }, ...options]
}
