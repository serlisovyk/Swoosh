import type { JournalInput } from '@/shared/graphql/generated'
import { findOption, readChoice } from '@/shared/list'
import { JOURNAL_PAGE_SIZE, UUID_PATTERN } from '../../constants'
import type { JournalAddress, SectionOption } from '../../types'

export function readJournalAddress(
  searchParams: URLSearchParams,
  sectionOptions: SectionOption[],
): JournalAddress {
  const author = searchParams.get('author') ?? ''

  return {
    section: readChoice(sectionOptions, searchParams.get('section')),
    author: UUID_PATTERN.test(author) ? author : '',
  }
}

export function toJournalInput(
  { section, author }: JournalAddress,
  sectionOptions: SectionOption[],
  page: number,
): JournalInput {
  const chosenSection = findOption(sectionOptions, section)?.section

  return {
    page,
    pageSize: JOURNAL_PAGE_SIZE,
    ...(chosenSection && { section: chosenSection }),
    ...(author && { authorId: author }),
  }
}
