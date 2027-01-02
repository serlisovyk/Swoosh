import { describe, expect, test } from '@jest/globals'
import { JournalAction, JournalSection } from '@/shared/graphql/generated'
import type { JournalRow } from '../../types'
import { toSubjectLink } from './subject-link.utils'

function createRow(action: JournalAction): JournalRow {
  return {
    __typename: 'JournalEntry',
    id: '1',
    createdAt: '2026-12-29T10:00:00.000Z',
    section: JournalSection.CATEGORIES,
    action,
    subjectId: 'category-1',
    subjectName: 'Running',
    author: null,
    changes: [],
  }
}

describe('toSubjectLink', () => {
  test.each([JournalAction.CATEGORY_CREATED, JournalAction.CATEGORY_CHANGED])(
    'leads from %s to the categories',
    (action) => {
      expect(toSubjectLink(createRow(action))).toEqual({
        label: 'Running',
        href: '/categories',
      })
    },
  )

  test.each([
    JournalAction.ARTICLE_CREATED,
    JournalAction.ARTICLE_CHANGED,
    JournalAction.ARTICLE_PUBLISHED,
    JournalAction.ARTICLE_WITHDRAWN,
  ])('leads from %s to the article', (action) => {
    const row = { ...createRow(action), section: JournalSection.ARTICLES }

    expect(toSubjectLink(row)).toEqual({
      label: 'Running',
      href: '/blog/category-1',
    })
  })

  test.each([
    JournalAction.PROMO_CODE_CREATED,
    JournalAction.PROMO_CODE_CHANGED,
  ])('leads from %s to the promo codes', (action) => {
    expect(toSubjectLink(createRow(action))).toEqual({
      label: 'Running',
      href: '/promo-codes',
    })
  })

  test.each([
    JournalAction.STAFF_ROLE_CHANGED,
    JournalAction.STAFF_INVITED,
    JournalAction.STAFF_INVITATION_RESENT,
    JournalAction.STAFF_INVITATION_CANCELLED,
    JournalAction.STAFF_JOINED,
  ])('leads from %s to the staff', (action) => {
    expect(toSubjectLink(createRow(action))).toEqual({
      label: 'Running',
      href: '/staff',
    })
  })

  test.each([
    JournalAction.SHOP_CONTACTS_CHANGED,
    JournalAction.DELIVERY_PRICES_CHANGED,
    JournalAction.PICKUP_SHOP_CREATED,
    JournalAction.PICKUP_SHOP_CHANGED,
  ])('leads from %s to the shop details', (action) => {
    const row = { ...createRow(action), section: JournalSection.SHOP }

    expect(toSubjectLink(row)).toEqual({
      label: 'Running',
      href: '/shop-details',
    })
  })

  test('leads from a change of a page to the page titles', () => {
    const row = createRow(JournalAction.PAGE_TITLE_CHANGED)

    expect(toSubjectLink({ ...row, section: JournalSection.SHOP })).toEqual({
      label: 'Running',
      href: '/page-titles',
    })
  })

  test('names a deleted subscriber by when the address was left', () => {
    const row = createRow(JournalAction.NEWSLETTER_SUBSCRIPTION_DELETED)

    const link = toSubjectLink({
      ...row,
      section: JournalSection.SHOP,
      subjectName: '2027-01-01 14:06 UTC',
    })

    expect(link).toEqual({
      label: expect.stringMatching(/^Subscriber of Jan 1, 2027, /),
    })
  })

  test('leads nowhere from a deleted article', () => {
    const row = createRow(JournalAction.ARTICLE_DELETED)

    expect(toSubjectLink({ ...row, section: JournalSection.ARTICLES })).toEqual(
      { label: 'Running', href: undefined },
    )
  })

  test('leads nowhere from a deleted category', () => {
    expect(toSubjectLink(createRow(JournalAction.CATEGORY_DELETED))).toEqual({
      label: 'Running',
      href: undefined,
    })
  })
})
