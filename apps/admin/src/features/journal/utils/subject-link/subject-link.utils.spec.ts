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

  test.each([JournalAction.ARTICLE_PUBLISHED, JournalAction.ARTICLE_WITHDRAWN])(
    'leads from %s to the blog',
    (action) => {
      expect(toSubjectLink(createRow(action))).toEqual({
        label: 'Running',
        href: '/blog',
      })
    },
  )

  test.each([
    JournalAction.PROMO_CODE_CREATED,
    JournalAction.PROMO_CODE_CHANGED,
  ])('leads from %s to the promo codes', (action) => {
    expect(toSubjectLink(createRow(action))).toEqual({
      label: 'Running',
      href: '/promo-codes',
    })
  })

  test('leads nowhere from a deleted article', () => {
    expect(toSubjectLink(createRow(JournalAction.ARTICLE_DELETED))).toEqual({
      label: 'Running',
      href: undefined,
    })
  })

  test('leads nowhere from a deleted category', () => {
    expect(toSubjectLink(createRow(JournalAction.CATEGORY_DELETED))).toEqual({
      label: 'Running',
      href: undefined,
    })
  })
})
