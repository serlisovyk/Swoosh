import {
  afterEach,
  beforeAll,
  describe,
  expect,
  jest,
  test,
} from '@jest/globals'
import { cleanup, screen, within } from '@testing-library/react'
import {
  installDialogStubs,
  installPopoverStubs,
  openSearch,
  renderPanel,
  stubSearchApi,
} from '@/tests/utils'

const HINT =
  'Type at least 2 characters. Orders, requests, messages and products are searched.'

function getWindow() {
  return screen.getByRole('dialog', { name: 'Search' })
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

    const button = await screen.findByRole('button', { name: 'Search' })

    const field = await openSearch()

    expect(document.activeElement).toBe(field)
    expect(button.getAttribute('aria-expanded')).toBe('true')
    expect(field.getAttribute('placeholder')).toBe(
      'Order number, name, email, phone or product',
    )
    expect(within(getWindow()).getAllByRole('status')[0]?.textContent).toBe(
      HINT,
    )
    expect(screen.queryByRole('listbox', { name: 'Results' })).toBeNull()
    expect(api.search).not.toHaveBeenCalled()
  })
})
