import { describe, expect, test } from '@jest/globals'
import { JournalSection, UserRole } from '@/shared/graphql/generated'
import { NO_JOURNAL_FILTERS } from '../../constants'
import { toSectionOptions } from '../section-options'
import { readJournalAddress, toJournalInput } from './journal-address.utils'

const AUTHOR_ID = '6f1d2c3b-4a59-4876-8b21-0c9d8e7f6a5b'

const ADMIN_OPTIONS = toSectionOptions(UserRole.ADMIN)

function read(query: string, options = ADMIN_OPTIONS) {
  return readJournalAddress(new URLSearchParams(query), options)
}

describe('readJournalAddress', () => {
  test('reads the section and the person', () => {
    expect(read(`section=products&author=${AUTHOR_ID}`)).toEqual({
      section: 'products',
      author: AUTHOR_ID,
    })
  })

  test('drops what fails its check', () => {
    expect(read('section=coupons&author=nobody')).toEqual({
      section: '',
      author: '',
    })
  })

  test('drops the section for a role without the filter', () => {
    expect(read('section=products', []).section).toBe('')
  })
})

describe('toJournalInput', () => {
  test('asks for the page and the chosen filters', () => {
    const address = { section: 'orders', author: AUTHOR_ID }

    expect(toJournalInput(address, ADMIN_OPTIONS, 2)).toEqual({
      page: 2,
      pageSize: 20,
      section: JournalSection.ORDERS,
      authorId: AUTHOR_ID,
    })
  })

  test('leaves out the filters that are not chosen', () => {
    expect(toJournalInput(NO_JOURNAL_FILTERS, ADMIN_OPTIONS, 1)).toEqual({
      page: 1,
      pageSize: 20,
    })
  })
})
