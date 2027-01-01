import {
  afterEach,
  beforeAll,
  describe,
  expect,
  jest,
  test,
} from '@jest/globals'
import { cleanup, fireEvent, screen, within } from '@testing-library/react'
import {
  createUserAnswer,
  installDialogStubs,
  installPopoverStubs,
  renderPanel,
  stubApi,
} from '@/tests/utils'

async function findMenu() {
  return within(await screen.findByRole('navigation', { name: 'Sections' }))
}

async function findSideColumn() {
  return within(await screen.findByRole('complementary'))
}

describe('Shell', () => {
  beforeAll(installDialogStubs)

  beforeAll(installPopoverStubs)

  afterEach(() => {
    cleanup()
    jest.restoreAllMocks()
  })

  test('marks the open section in the menu', async () => {
    stubApi().answer.mockReturnValue(createUserAnswer('ADMIN'))

    renderPanel('/orders')

    const menu = await findMenu()
    const links = menu.getAllByRole('link')

    expect(
      links.map((link) => [link.textContent, link.getAttribute('href')]),
    ).toEqual([
      ['Home', '/'],
      ['Orders', '/orders'],
      ['Customers', '/customers'],
      ['Subscribers', '/subscribers'],
      ['Promo codes', '/promo-codes'],
      ['Leads', '/leads'],
      ['Reviews', '/reviews'],
      ['Products', '/products'],
      ['Categories', '/categories'],
      ['Blog', '/blog'],
      ['Staff', '/staff'],
      ['Journal', '/journal'],
      ['Shop details', '/shop-details'],
      ['Page titles', '/page-titles'],
    ])
    expect(
      links
        .filter((link) => link.getAttribute('aria-current') === 'page')
        .map((link) => link.textContent),
    ).toEqual(['Orders'])
    expect(menu.getByText('Sales')).toBeDefined()
  })

  test.each(['ADMIN', 'MANAGER'])(
    'puts the home page first for the %s, marked on itself',
    async (role) => {
      stubApi().answer.mockReturnValue(createUserAnswer(role))

      renderPanel('/')

      const menu = await findMenu()
      const [home] = menu.getAllByRole('link')

      expect(home?.textContent).toBe('Home')
      expect(home?.getAttribute('aria-current')).toBe('page')
    },
  )

  test.each([
    ['ADMIN', 'Administrator'],
    ['MANAGER', 'Manager'],
  ])('names the %s and their role', async (role, label) => {
    stubApi().answer.mockReturnValue(createUserAnswer(role))

    renderPanel('/orders')

    const column = await findSideColumn()

    expect(column.getByRole('img', { name: 'Swoosh Store' })).toBeDefined()
    expect(column.getByText('Jane Doe')).toBeDefined()
    expect(column.getByText(label)).toBeDefined()
    expect(column.getByRole('button', { name: 'Log out' })).toBeDefined()
    expect(column.queryByText('jane@example.com')).toBeNull()
  })

  test('shows the email of a person without a name', async () => {
    stubApi().answer.mockReturnValue(createUserAnswer('ADMIN', null))

    renderPanel('/orders')

    const column = await findSideColumn()

    expect(column.getByText('jane@example.com')).toBeDefined()
  })

  test('opens the menu by its button and closes it after a link', async () => {
    stubApi().answer.mockReturnValue(createUserAnswer('ADMIN'))

    renderPanel('/orders')

    const button = await screen.findByRole('button', { name: 'Open menu' })

    expect(screen.queryByRole('dialog')).toBeNull()

    fireEvent.click(button)

    const drawer = within(screen.getByRole('dialog', { name: 'Menu' }))

    expect(button.getAttribute('aria-expanded')).toBe('true')
    expect(drawer.getByRole('button', { name: 'Log out' })).toBeDefined()

    fireEvent.click(drawer.getByRole('link', { name: 'Orders' }))

    expect(screen.queryByRole('dialog')).toBeNull()
    expect(button.getAttribute('aria-expanded')).toBe('false')
  })
})
