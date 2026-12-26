import {
  beforeAll,
  beforeEach,
  describe,
  expect,
  jest,
  test,
} from '@jest/globals'
import { fireEvent, render, screen, within } from '@testing-library/react'
import { BOOTS, LOGGED_IN, SNEAKERS } from '@/tests/constants'
import {
  createSessionWrapper,
  installDialogStubs,
  mockPathname,
} from '@/tests/utils'

mockPathname()

const { CatalogMenu } = await import('./catalog-menu')

const wrapper = createSessionWrapper()

const togglePopover = jest.fn<(force?: boolean) => boolean>()

function getPanel() {
  const button = screen
    .getAllByRole('button', { name: 'Catalog' })
    .find((element) => element.hasAttribute('popovertarget'))

  const panel = document.getElementById(
    button?.getAttribute('popovertarget') ?? '',
  )

  if (!button || !panel) {
    throw new Error('No button of the menu or no panel')
  }

  return { button, panel }
}

function getBurger() {
  const burger = screen
    .getAllByRole('button', { name: 'Catalog' })
    .find((element) => element.hasAttribute('aria-expanded'))

  if (!burger) {
    throw new Error('No burger')
  }

  return burger
}

function readLinks(area: HTMLElement) {
  return within(area)
    .getAllByRole('link')
    .map((link) => [link.textContent, link.getAttribute('href')])
}

describe('CatalogMenu', () => {
  beforeAll(() => {
    installDialogStubs()
    HTMLElement.prototype.togglePopover = togglePopover
  })

  beforeEach(() => void togglePopover.mockClear())

  test('has the categories and the collections under the button', () => {
    render(<CatalogMenu categories={[SNEAKERS, BOOTS]} />, { wrapper })

    const { panel } = getPanel()

    expect(panel.getAttribute('popover')).toBe('auto')
    expect(readLinks(panel)).toEqual([
      ['All products', '/catalog'],
      ['Sneakers', '/catalog?category=sneakers'],
      ['Boots', '/catalog?category=boots'],
      ['New', '/catalog/new'],
      ['Hits', '/catalog/hits'],
      ['Sale', '/catalog/sale'],
    ])
  })

  test.each([undefined, []])(
    'leads to the whole catalog with the categories %j',
    (categories) => {
      render(<CatalogMenu categories={categories} />, { wrapper })

      const { panel } = getPanel()

      expect(readLinks(panel)).toEqual([
        ['All products', '/catalog'],
        ['New', '/catalog/new'],
        ['Hits', '/catalog/hits'],
        ['Sale', '/catalog/sale'],
      ])
    },
  )

  test('closes the panel under the button by a link', () => {
    render(<CatalogMenu categories={[SNEAKERS]} />, { wrapper })

    const { panel } = getPanel()

    fireEvent.click(within(panel).getByRole('link', { name: 'Sneakers' }))

    expect(togglePopover).toHaveBeenCalledWith(false)
  })

  test('closes the panel under the button when the focus leaves it', () => {
    render(
      <>
        <CatalogMenu />
        <button type="button">Outside</button>
      </>,
      { wrapper },
    )

    const { button } = getPanel()

    fireEvent.blur(button, {
      relatedTarget: screen.getByRole('button', { name: 'Outside' }),
    })

    expect(togglePopover).toHaveBeenCalledWith(false)
  })

  test('keeps the panel while the focus stays in the menu or nowhere', () => {
    render(<CatalogMenu />, { wrapper })

    const { button, panel } = getPanel()

    fireEvent.blur(button, {
      relatedTarget: within(panel).getByRole('link', { name: 'New' }),
    })

    fireEvent.blur(button)

    expect(togglePopover).not.toHaveBeenCalled()
  })

  test('opens a panel from the side by the burger', () => {
    render(<CatalogMenu categories={[SNEAKERS]} />, { wrapper })

    const burger = getBurger()

    fireEvent.click(burger)

    const drawer = screen.getByRole('dialog', { name: 'Catalog' })

    expect(burger.getAttribute('aria-expanded')).toBe('true')
    expect(readLinks(drawer)).toEqual([
      ['All products', '/catalog'],
      ['Sneakers', '/catalog?category=sneakers'],
      ['New', '/catalog/new'],
      ['Hits', '/catalog/hits'],
      ["Men's", '/catalog/men'],
      ["Women's", '/catalog/women'],
      ["Kids'", '/catalog/kids'],
      ['Sale', '/catalog/sale'],
      ['About us', '/about'],
      ['Blog', '/blog'],
      ['Delivery', '/delivery'],
      ['Payment', '/delivery#payment'],
      ['Contacts', '/contacts'],
      ['Custom order', '/custom-order'],
      ['Sign in / Register', '/sign-in'],
    ])
  })

  test('closes the panel from the side when a search is sent', () => {
    render(<CatalogMenu />, { wrapper })

    fireEvent.click(getBurger())

    fireEvent.submit(
      screen.getByRole('searchbox', { name: 'Search the catalog' }),
    )

    expect(screen.queryByRole('dialog')).toBeNull()
  })

  test('leads a signed-in person to their account from the side', () => {
    render(<CatalogMenu />, {
      wrapper: createSessionWrapper(LOGGED_IN),
    })

    fireEvent.click(getBurger())

    const drawer = screen.getByRole('dialog', { name: 'Catalog' })

    expect(readLinks(drawer).at(-1)).toEqual(['Account', '/account'])
  })

  test('has no section of categories when there are none', () => {
    render(<CatalogMenu />, { wrapper })

    fireEvent.click(getBurger())

    expect(screen.queryByText('Categories')).toBeNull()
  })

  test('closes the panel from the side by a link', () => {
    render(<CatalogMenu />, { wrapper })

    const burger = getBurger()

    fireEvent.click(burger)

    const drawer = screen.getByRole('dialog')

    fireEvent.click(within(drawer).getByRole('link', { name: 'Blog' }))

    expect(screen.queryByRole('dialog')).toBeNull()
    expect(burger.getAttribute('aria-expanded')).toBe('false')
  })
})
