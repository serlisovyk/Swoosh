import {
  afterEach,
  beforeAll,
  describe,
  expect,
  jest,
  test,
} from '@jest/globals'
import { cleanup, screen, within } from '@testing-library/react'
import { UserRole } from '@/shared/graphql/generated'
import type { SearchAnswerParts } from '@/tests/types'
import {
  BUYER,
  createSearchAnswer,
  installDialogStubs,
  installPopoverStubs,
  NAMELESS_BUYER,
  openSearch,
  renderPanel,
  stubSearchApi,
  typeSearch,
} from '@/tests/utils'

async function search(parts: SearchAnswerParts, role?: UserRole) {
  const api = stubSearchApi(role)

  api.search.mockReturnValue(createSearchAnswer(parts))
  renderPanel('/orders')

  typeSearch(await openSearch(), 'a b')

  await screen.findByRole('option', { name: /^Order 10214/ })

  return within(screen.getByRole('listbox', { name: 'Results' }))
}

function readOptions(group: HTMLElement) {
  return within(group)
    .getAllByRole('option')
    .map((option) => [option.textContent, option.getAttribute('href')])
}

describe('SearchWindow with customers', () => {
  beforeAll(installDialogStubs)

  beforeAll(installPopoverStubs)

  afterEach(() => {
    cleanup()
    jest.restoreAllMocks()
  })

  test('shows them after the orders, with the way to all of them', async () => {
    const results = await search({
      customers: [BUYER, NAMELESS_BUYER],
      totals: { customers: 12 },
    })

    const groups = results.getAllByRole('group')

    expect(
      groups.map((group) => within(group).getAllByRole('option').length),
    ).toEqual([1, 3, 1, 1, 1])
    expect(results.getByRole('group', { name: 'Customers' })).toBe(groups[1])
    expect(
      readOptions(results.getByRole('group', { name: 'Customers' })),
    ).toEqual([
      [
        expect.stringMatching(
          /^Anna Smithanna@example\.com · Nov 2, 2026, 9:15\sAM$/,
        ),
        '/customers/anna',
      ],
      [
        expect.stringMatching(/^sam@example\.comNov 2, 2026, 9:15\sAM$/),
        '/customers/sam',
      ],
      ['All 12 customers', '/customers?search=a+b'],
    ])
  })

  test('has no such group for a manager', async () => {
    const results = await search(
      { customers: null, products: null },
      UserRole.MANAGER,
    )

    expect(results.queryByRole('group', { name: 'Customers' })).toBeNull()
  })
})
