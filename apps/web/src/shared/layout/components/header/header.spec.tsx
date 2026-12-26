import { lazy } from 'react'
import { beforeAll, describe, expect, test } from '@jest/globals'
import { render, screen, within } from '@testing-library/react'
import { LOADING, LOGGED_IN, UNAVAILABLE } from '@/tests/constants'
import {
  createSessionWrapper,
  installDialogStubs,
  mockNextImage,
  mockPathname,
} from '@/tests/utils'

const usePathname = mockPathname()
await mockNextImage()

const { Header } = await import('./header')

const guest = createSessionWrapper()
const signedIn = createSessionWrapper(LOGGED_IN)

describe('Header', () => {
  beforeAll(installDialogStubs)

  test('leads home through its logo', () => {
    render(<Header />, { wrapper: guest })

    const logo = screen.getByRole('link', { name: 'Swoosh Store' })

    expect(logo.getAttribute('href')).toBe('/')
  })

  test('has the links to the pages', () => {
    render(<Header />, { wrapper: guest })

    const links = within(
      screen.getByRole('navigation', { name: 'Pages' }),
    ).getAllByRole('link')

    expect(
      links.map((link) => [link.textContent, link.getAttribute('href')]),
    ).toEqual([
      ['About us', '/about'],
      ['Blog', '/blog'],
      ['Delivery', '/delivery'],
      ['Payment', '/delivery#payment'],
      ['Contacts', '/contacts'],
      ['Custom order', '/custom-order'],
    ])
  })

  test('has the menu and the parts of the catalog in its navigation', () => {
    render(<Header />, { wrapper: guest })

    const navigation = within(
      screen.getByRole('navigation', { name: 'Catalog' }),
    )

    expect(navigation.getAllByRole('button', { name: 'Catalog' })).toHaveLength(
      2,
    )

    for (const name of ["Men's", "Women's", "Kids'"]) {
      expect(navigation.getAllByRole('link', { name }).length).toBeGreaterThan(
        0,
      )
    }
  })

  test('has the menu it is given in place of its own', () => {
    render(<Header catalogMenu={<button type="button">Given menu</button>} />, {
      wrapper: guest,
    })

    const navigation = within(
      screen.getByRole('navigation', { name: 'Catalog' }),
    )

    expect(navigation.getByRole('button', { name: 'Given menu' })).toBeDefined()
    expect(navigation.queryByRole('button', { name: 'Catalog' })).toBeNull()
  })

  test('has its own menu while the one it is given loads', () => {
    const Loading = lazy(() => new Promise<never>(() => {}))

    render(<Header catalogMenu={<Loading />} />, { wrapper: guest })

    const buttons = screen.getAllByRole('button', { name: 'Catalog' })

    expect(buttons).toHaveLength(2)
  })

  test.each([
    ['Sign in / Register', '/sign-in'],
    ['Account', '/sign-in'],
    ['Favorites', '/favorites'],
    ['Cart', '/cart'],
  ])('links "%s" to %s', (name, address) => {
    render(<Header />, { wrapper: guest })

    const link = screen.getByRole('link', { name })

    expect(link.getAttribute('href')).toBe(address)
  })

  test('opens the search by its magnifier', () => {
    render(<Header />, { wrapper: guest })

    const magnifier = screen.getByRole('button', { name: 'Open search' })

    expect(magnifier.hasAttribute('popovertarget')).toBe(true)
  })

  test('leads a signed-in person to their account, by text and by icon', () => {
    render(<Header />, { wrapper: signedIn })

    const links = screen.getAllByRole('link', { name: 'Account' })

    expect(links.map((link) => link.getAttribute('href'))).toEqual([
      '/account',
      '/account',
    ])
    expect(
      screen.queryByRole('link', { name: 'Sign in / Register' }),
    ).toBeNull()
  })

  test.each([
    ['loading', LOADING],
    ['unavailable', UNAVAILABLE],
  ])('looks as for a guest while the session is %s', (_state, session) => {
    render(<Header />, { wrapper: createSessionWrapper(session) })

    const link = screen.getByRole('link', { name: 'Sign in / Register' })

    expect(link.getAttribute('href')).toBe('/sign-in')
  })

  test('has the cart link it is given in place of its own', () => {
    render(<Header cartLink={<button type="button">Given cart</button>} />, {
      wrapper: guest,
    })

    expect(screen.getByRole('button', { name: 'Given cart' })).toBeDefined()
    expect(screen.queryByRole('link', { name: 'Cart' })).toBeNull()
  })

  test('marks the icon of the open page', () => {
    usePathname.mockReturnValue('/cart')

    render(<Header />, { wrapper: guest })

    const cart = screen.getByRole('link', { name: 'Cart' })

    expect(cart.getAttribute('aria-current')).toBe('page')
  })
})
