import { ApolloProvider } from '@apollo/client/react'
import { beforeAll, beforeEach, describe, expect, test } from '@jest/globals'
import { fireEvent, render, screen, within } from '@testing-library/react'
import {
  createApiClient,
  installDialogStubs,
  mockPathname,
} from '@/tests/utils'

const usePathname = mockPathname()

const { AccountMenu } = await import('./account-menu')

function renderMenu(pathname: string) {
  usePathname.mockReturnValue(pathname)

  const api = createApiClient()

  render(
    <ApolloProvider client={api.client}>
      <AccountMenu />
    </ApolloProvider>,
  )
}

function queryOpener() {
  return screen.queryByRole('button', { name: 'Open account menu' })
}

describe('AccountMenu', () => {
  beforeAll(installDialogStubs)

  beforeEach(() => void usePathname.mockReset())

  test('leads to the pages of the account and out of it', () => {
    renderMenu('/account')

    const menu = screen.getByRole('navigation', { name: 'Account menu' })

    const links = within(menu)
      .getAllByRole('link')
      .map((link) => [link.textContent, link.getAttribute('href')])

    expect(links).toEqual([
      ['My account', '/account'],
      ['Edit profile', '/account/profile'],
      ['My orders', '/account/orders'],
      ['My address', '/account/address'],
      ['Favorites', '/favorites'],
      ['Change password', '/account/password'],
      ['Delete account', '/account/delete'],
    ])
    expect(within(menu).getByRole('button', { name: 'Log out' })).toBeDefined()
  })

  test('marks the present page and no other', () => {
    renderMenu('/account/profile')

    const menu = screen.getByRole('navigation', { name: 'Account menu' })

    const marked = within(menu)
      .getAllByRole('link')
      .filter((link) => link.getAttribute('aria-current') === 'page')
      .map((link) => link.textContent)

    expect(marked).toEqual(['Edit profile'])
  })

  test('keeps My orders marked on the page of an order', () => {
    renderMenu('/account/orders/order-11')

    const menu = screen.getByRole('navigation', { name: 'Account menu' })

    const marked = within(menu)
      .getAllByRole('link')
      .filter((link) => link.hasAttribute('aria-current'))
      .map((link) => link.textContent)

    expect(marked).toEqual(['My orders'])
  })

  test('has no button of the drawer on the account home', () => {
    renderMenu('/account')

    expect(queryOpener()).toBeNull()
  })

  test('opens in a drawer on an inner page and closes after a choice', () => {
    renderMenu('/account/profile')
    const opener = screen.getByRole('button', { name: 'Open account menu' })

    fireEvent.click(opener)

    const drawer = screen.getByRole<HTMLDialogElement>('dialog')

    expect(drawer.open).toBe(true)

    fireEvent.click(within(drawer).getByRole('link', { name: 'My account' }))

    expect(drawer.open).toBe(false)
    expect(opener.getAttribute('aria-expanded')).toBe('false')
  })
})
