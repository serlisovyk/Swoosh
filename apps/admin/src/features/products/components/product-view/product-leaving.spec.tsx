import {
  afterEach,
  beforeAll,
  describe,
  expect,
  jest,
  test,
} from '@jest/globals'
import {
  act,
  cleanup,
  fireEvent,
  screen,
  waitFor,
  within,
} from '@testing-library/react'
import {
  confirmDialog,
  createProductAnswer,
  createRefusal,
  findInput,
  getDialog,
  getInput,
  installDialogStubs,
  installPopoverStubs,
  pressPageButton,
  renderPanel,
  stubProductPageApi,
  typeInto,
} from '@/tests/utils'

const PRODUCT_ID = '0193a3a0-0000-7000-8000-000000000001'
const QUESTION = 'Leave without saving?'
const SESSION_MESSAGE =
  'Your session has ended. Sign in in another tab, then save again.'

async function openProduct() {
  const api = stubProductPageApi()
  const { client, router } = renderPanel(`/products/${PRODUCT_ID}`)
  await findInput('Name')

  return { api, client, router }
}

function leaveByLink() {
  fireEvent.click(screen.getByRole('link', { name: 'Back to products' }))
}

function closeTab() {
  const event = new Event('beforeunload', { cancelable: true })
  window.dispatchEvent(event)

  return event.defaultPrevented
}

describe('Leaving the form of a product', () => {
  beforeAll(installDialogStubs)

  beforeAll(installPopoverStubs)

  afterEach(() => {
    cleanup()
    jest.restoreAllMocks()
  })

  test('asks nothing while nothing was changed', async () => {
    const { router } = await openProduct()

    expect(closeTab()).toBe(false)

    leaveByLink()

    await waitFor(() =>
      expect(router.state.location.pathname).toBe('/products'),
    )
  })

  test('asks before unsaved changes are left behind', async () => {
    const { router } = await openProduct()
    typeInto('Name', 'Road Runner')

    expect(closeTab()).toBe(true)

    leaveByLink()
    await screen.findByRole('dialog', { name: QUESTION })
    confirmDialog(getDialog(QUESTION), 'Go back')

    await waitFor(() => expect(screen.queryByRole('dialog')).toBeNull())

    expect(router.state.location.pathname).toBe(`/products/${PRODUCT_ID}`)
    expect(getInput('Name').value).toBe('Road Runner')

    leaveByLink()
    await screen.findByRole('dialog', { name: QUESTION })
    confirmDialog(getDialog(QUESTION), 'Leave')

    await waitFor(() =>
      expect(router.state.location.pathname).toBe('/products'),
    )
  })

  test('counts the numbers of the stock', async () => {
    await openProduct()

    fireEvent.change(
      screen.getByRole('textbox', { name: 'Change of Black, size 40' }),
      { target: { value: '2' } },
    )

    expect(closeTab()).toBe(true)
  })

  test('asks nothing after a save', async () => {
    const { api } = await openProduct()
    api.update.mockReturnValue(
      createProductAnswer('updateProduct', {
        name: 'Road Runner',
        version: 2,
      }),
    )
    typeInto('Name', 'Road Runner')

    await pressPageButton('Save draft')

    expect(closeTab()).toBe(false)
  })

  test('asks nothing after a save that had nothing to send', async () => {
    await openProduct()
    typeInto('Name', 'Trail Runner ')

    await pressPageButton('Save draft')

    expect(closeTab()).toBe(false)
  })

  test('asks nothing after a draft is created', async () => {
    const api = stubProductPageApi()
    api.create.mockReturnValue(createProductAnswer('createProduct'))
    api.product.mockReturnValue(createProductAnswer('adminProduct'))
    const { router } = renderPanel('/products/new')
    await findInput('Name')
    typeInto('Name', 'Trail Runner')
    typeInto('Description', 'A pair for paths.')
    typeInto('Price, $', '1')
    typeInto('Color 1', 'Black')
    typeInto('Sizes of color 1', '40')
    fireEvent.click(screen.getByRole('combobox', { name: /^Category/ }))
    fireEvent.click(
      screen.getByRole('option', { name: 'Running', hidden: true }),
    )
    fireEvent.click(screen.getByRole('combobox', { name: /^Gender/ }))
    fireEvent.click(screen.getByRole('option', { name: 'Men', hidden: true }))

    await pressPageButton('Create draft')

    await waitFor(() =>
      expect(router.state.location.pathname).toBe(`/products/${PRODUCT_ID}`),
    )

    expect(screen.queryByRole('dialog')).toBeNull()
  })

  test('asks before it logs out', async () => {
    const { api, router } = await openProduct()
    typeInto('Name', 'Road Runner')

    fireEvent.click(screen.getByRole('button', { name: 'Log out' }))
    await screen.findByRole('dialog', { name: QUESTION })
    confirmDialog(getDialog(QUESTION), 'Go back')

    await waitFor(() => expect(screen.queryByRole('dialog')).toBeNull())

    expect(router.state.location.pathname).toBe(`/products/${PRODUCT_ID}`)
    expect(
      api.request.mock.calls.map(([call]) => call.operationName),
    ).not.toContain('LogOut')
  })

  test('says nothing about the session when a query fails behind the page', async () => {
    const { api, client } = await openProduct()
    api.categories.mockReturnValue(createRefusal('UNAUTHORIZED'))
    typeInto('Name', 'Road Runner')

    await act(async () => {
      await expect(
        client.refetchQueries({ include: ['Categories'] }),
      ).rejects.toThrow('Refused')
    })

    expect(screen.queryByText(SESSION_MESSAGE)).toBeNull()
    expect(getInput('Name').value).toBe('Road Runner')
  })

  test('keeps the page when the session ends during a save', async () => {
    const { api, router } = await openProduct()
    api.update.mockReturnValueOnce(createRefusal('UNAUTHORIZED'))
    api.update.mockReturnValue(
      createProductAnswer('updateProduct', {
        name: 'Road Runner',
        version: 2,
      }),
    )
    typeInto('Name', 'Road Runner')

    await pressPageButton('Save draft')

    expect(screen.getAllByText(SESSION_MESSAGE)[0]).toBeDefined()
    expect(router.state.location.pathname).toBe(`/products/${PRODUCT_ID}`)
    expect(getInput('Name').value).toBe('Road Runner')

    await pressPageButton('Save draft')

    expect(within(document.body).getAllByText('Product saved')[0]).toBeDefined()
  })

  test('keeps the page with unsaved stock when the session ends', async () => {
    const { api, router } = await openProduct()
    api.change.mockReturnValue(createRefusal('UNAUTHORIZED'))
    const field = screen.getByRole<HTMLInputElement>('textbox', {
      name: 'Change of Black, size 40',
    })
    fireEvent.change(field, { target: { value: '2' } })

    await pressPageButton('Save stock')

    expect((await screen.findAllByText(SESSION_MESSAGE))[0]).toBeDefined()
    expect(router.state.location.pathname).toBe(`/products/${PRODUCT_ID}`)
    expect(field.value).toBe('2')
  })
})
