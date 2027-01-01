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
  installDialogStubs,
  installPopoverStubs,
  openSearch,
  renderPanel,
  stubSearchApi,
} from '@/tests/utils'

const HINT =
  'Type at least 2 characters. Orders, customers, requests, messages and products are searched.'

function getWindow() {
  return screen.getByRole('dialog', { name: 'Search' })
}

function pressShortcut(
  target: Element,
  keys: KeyboardEventInit = { ctrlKey: true },
) {
  return fireEvent.keyDown(target, { code: 'KeyK', ...keys })
}

describe('Opening the search', () => {
  beforeAll(installDialogStubs)

  beforeAll(installPopoverStubs)

  afterEach(() => {
    cleanup()
    jest.restoreAllMocks()
  })

  test('opens by its button with the focus in an empty field', async () => {
    const api = stubSearchApi()

    renderPanel('/orders')

    const button = await screen.findByRole('button', { name: 'Search Ctrl K' })

    expect(button.textContent).toBe('Ctrl K')
    expect(button.getAttribute('aria-keyshortcuts')).toBe('Control+K')

    const field = await openSearch()

    expect(document.activeElement).toBe(field)
    expect(button.getAttribute('aria-expanded')).toBe('true')
    expect(field.getAttribute('placeholder')).toBe(
      'Order number, customer, name, email, phone or product',
    )
    expect(within(getWindow()).getAllByRole('status')[0]?.textContent).toBe(
      HINT,
    )
    expect(screen.queryByRole('listbox', { name: 'Results' })).toBeNull()
    expect(api.search).not.toHaveBeenCalled()
  })

  test('opens by Ctrl+K from a field, in place of the browser', async () => {
    stubSearchApi()

    renderPanel('/orders')

    const field = await screen.findByRole('searchbox')
    field.focus()

    const isLeftToBrowser = pressShortcut(field)

    expect(isLeftToBrowser).toBe(false)
    expect(getWindow()).toBeDefined()
  })

  test('takes Cmd+K on a Mac and leaves Ctrl+K to the field', async () => {
    jest.spyOn(navigator, 'userAgent', 'get').mockReturnValue('Macintosh')
    stubSearchApi()

    renderPanel('/orders')

    const button = await screen.findByRole('button', { name: 'Search ⌘K' })

    expect(button.textContent).toBe('⌘K')
    expect(button.getAttribute('aria-keyshortcuts')).toBe('Meta+K')
    expect(pressShortcut(document.body)).toBe(true)
    expect(screen.queryByRole('dialog')).toBeNull()

    pressShortcut(document.body, { metaKey: true })

    expect(getWindow()).toBeDefined()
  })

  test.each([
    ['another letter', { code: 'KeyL', ctrlKey: true }],
    ['Shift', { ctrlKey: true, shiftKey: true }],
    ['Alt, as AltGr sends', { ctrlKey: true, altKey: true }],
    ['no modifier', {}],
  ])('leaves a press with %s alone', async (_, keys) => {
    stubSearchApi()

    renderPanel('/orders')

    await screen.findByRole('button', { name: 'Search Ctrl K' })

    pressShortcut(document.body, keys)

    expect(screen.queryByRole('dialog')).toBeNull()
  })

  test('does not open over another window', async () => {
    stubSearchApi()

    renderPanel('/orders')

    fireEvent.click(
      await screen.findByRole('button', { name: 'Notifications' }),
    )

    const isLeftToBrowser = pressShortcut(document.body)

    expect(isLeftToBrowser).toBe(false)
    expect(screen.queryByRole('dialog', { name: 'Search' })).toBeNull()
  })
})
