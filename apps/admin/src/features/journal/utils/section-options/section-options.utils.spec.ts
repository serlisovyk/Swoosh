import { describe, expect, test } from '@jest/globals'
import { JournalSection, UserRole } from '@/shared/graphql/generated'
import { toSectionOptions } from './section-options.utils'

describe('toSectionOptions', () => {
  test('offers every section to an administrator', () => {
    expect(toSectionOptions(UserRole.ADMIN)).toEqual([
      { value: '', label: 'All', section: undefined },
      {
        value: 'articles',
        label: 'Articles',
        section: JournalSection.ARTICLES,
      },
      {
        value: 'categories',
        label: 'Categories',
        section: JournalSection.CATEGORIES,
      },
      { value: 'orders', label: 'Orders', section: JournalSection.ORDERS },
      {
        value: 'products',
        label: 'Products',
        section: JournalSection.PRODUCTS,
      },
      {
        value: 'promo_codes',
        label: 'Promo codes',
        section: JournalSection.PROMO_CODES,
      },
      {
        value: 'requests',
        label: 'Requests',
        section: JournalSection.REQUESTS,
      },
      {
        value: 'reviews',
        label: 'Reviews',
        section: JournalSection.REVIEWS,
      },
      { value: 'shop', label: 'Shop', section: JournalSection.SHOP },
      { value: 'staff', label: 'Staff', section: JournalSection.STAFF },
    ])
  })

  test('offers a manager the sections of orders, requests and reviews', () => {
    expect(toSectionOptions(UserRole.MANAGER)).toEqual([
      { value: '', label: 'All', section: undefined },
      { value: 'orders', label: 'Orders', section: JournalSection.ORDERS },
      {
        value: 'requests',
        label: 'Requests',
        section: JournalSection.REQUESTS,
      },
      {
        value: 'reviews',
        label: 'Reviews',
        section: JournalSection.REVIEWS,
      },
    ])
  })

  test.each([UserRole.USER, undefined])('offers no filter to %s', (role) => {
    expect(toSectionOptions(role)).toEqual([])
  })
})
