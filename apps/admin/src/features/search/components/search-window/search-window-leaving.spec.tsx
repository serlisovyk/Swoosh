import {
  afterEach,
  beforeAll,
  describe,
  expect,
  jest,
  test,
} from '@jest/globals'
import { cleanup, fireEvent, screen, waitFor } from '@testing-library/react'
import {
  confirmDialog,
  createSearchAnswer,
  findInput,
  getDialog,
  installDialogStubs,
  installPopoverStubs,
  openSearch,
  renderPanel,
  stubProductPageApi,
  typeInto,
  typeSearch,
} from '@/tests/utils'

const PRODUCT_PATH = '/products/0193a3a0-0000-7000-8000-000000000001'

describe('A jump from the search out of an unsaved form', () => {
  beforeAll(installDialogStubs)

  beforeAll(installPopoverStubs)

  afterEach(() => {
    cleanup()
    jest.restoreAllMocks()
  })

  test('asks first and keeps the page on a refusal', async () => {
    const api = stubProductPageApi()
    const answer = api.answer.getMockImplementation()

    api.answer.mockImplementation((operationName, variables) => {
      if (operationName === 'AdminSearch') return createSearchAnswer()

      return answer?.(operationName, variables) ?? new Error('No answer')
    })

    const { router } = renderPanel(PRODUCT_PATH)

    await findInput('Name')

    typeInto('Name', 'Road Runner')

    typeSearch(await openSearch(), 'anna')
    fireEvent.click(await screen.findByRole('option', { name: /Order 10214/ }))

    await waitFor(() =>
      expect(getDialog('Leave without saving?')).toBeDefined(),
    )

    confirmDialog(getDialog('Leave without saving?'), 'Go back')

    expect(router.state.location.pathname).toBe(PRODUCT_PATH)
  })
})
