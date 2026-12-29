import { describe, expect, test } from '@jest/globals'
import { JournalSection, UserRole } from '@/shared/graphql/generated'
import { toSectionOptions } from './section-options.utils'

describe('toSectionOptions', () => {
  test('offers the sections to a role that reads more than one', () => {
    expect(toSectionOptions(UserRole.ADMIN)).toEqual([
      { value: '', label: 'All', section: undefined },
      { value: 'orders', label: 'Orders', section: JournalSection.ORDERS },
      {
        value: 'products',
        label: 'Products',
        section: JournalSection.PRODUCTS,
      },
    ])
  })

  test.each([UserRole.MANAGER, UserRole.USER, undefined])(
    'offers no filter to %s',
    (role) => {
      expect(toSectionOptions(role)).toEqual([])
    },
  )
})
