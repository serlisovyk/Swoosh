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
import { enterGuestView } from '@/shared/session'
import {
  createProduct,
  createProductsAnswer,
  forgetGuestView,
  getField,
  getPreviews,
  getStock,
  installPopoverStubs,
  openStock,
  renderPanel,
  stubProductsApi,
  type,
} from '@/tests/utils'

describe('StockEditor', () => {
  beforeAll(installPopoverStubs)

  afterEach(async () => {
    cleanup()
    jest.restoreAllMocks()
    await forgetGuestView()
  })

  test('opens under its row with the stock of each color and size', async () => {
    stubProductsApi()

    renderPanel('/products')

    const button = await screen.findByRole('button', { name: 'Meadow Runner' })

    expect(button.getAttribute('aria-expanded')).toBe('false')

    fireEvent.click(button)

    const editor = screen.getByRole('form', { name: 'Stock of Meadow Runner' })
    const black = within(editor).getByRole('group', { name: 'Black' })

    expect(button.getAttribute('aria-expanded')).toBe('true')
    expect(button.getAttribute('aria-controls')).toBe(editor.id)
    expect(within(black).getByText('2 in stock')).toBeDefined()
    expect(within(black).getByText('3 in stock')).toBeDefined()
    expect(getStock().getByText('0 in stock')).toBeDefined()
    expect(getField('White, size 42').value).toBe('')
  })

  test('steps and reads a change and says what the stock will be', async () => {
    stubProductsApi()

    renderPanel('/products')
    await openStock()

    const add = screen.getByRole('button', {
      name: 'Add one to Black, size 41',
    })
    const take = screen.getByRole('button', {
      name: 'Take one from Black, size 41',
    })

    fireEvent.click(add)
    fireEvent.click(add)

    expect(getField('Black, size 41').value).toBe('+2')
    expect(getPreviews()).toEqual(['→ Will be 4'])

    fireEvent.click(take)
    fireEvent.click(take)

    expect(getField('Black, size 41').value).toBe('')

    type('Black, size 41', '5')
    fireEvent.blur(getField('Black, size 41'))

    expect(getField('Black, size 41').value).toBe('+5')

    type('Black, size 41', 'two')

    expect(getField('Black, size 41').value).toBe('+5')

    type('Black, size 41', '-2')
    fireEvent.blur(getField('Black, size 41'))

    expect(getField('Black, size 41').value).toBe('−2')
    expect(getPreviews()).toEqual(['→ Will be 0'])

    type('Black, size 41', '-3')

    expect(getPreviews()).toEqual([])
  })

  test('loses the numbers when the row is closed or the list changes', async () => {
    stubProductsApi()

    const { router } = renderPanel('/products')
    const button = await openStock()
    type('Black, size 41', '+1')

    fireEvent.click(button)
    fireEvent.click(button)

    expect(getField('Black, size 41').value).toBe('')

    await act(() => router.navigate('/products?sort=name-asc'))

    await waitFor(() => expect(screen.queryByRole('form')).toBeNull())
  })

  test('says that a product has no sizes', async () => {
    const api = stubProductsApi()
    api.products.mockReturnValue(
      createProductsAnswer([createProduct({ colors: [] })]),
    )

    renderPanel('/products')
    await openStock()

    expect(getStock().getByText('No sizes')).toBeDefined()
    expect(screen.queryByRole('button', { name: 'Save stock' })).toBeNull()
  })

  test('shows a guest the stock and lets nothing be changed', async () => {
    stubProductsApi(null)
    enterGuestView()

    renderPanel('/products')
    await openStock()

    const reason = screen.getByText('A guest can not change the stock.')
    const field = getField('Black, size 41')
    const save = screen.getByRole<HTMLButtonElement>('button', {
      name: 'Save stock',
    })

    expect(field.disabled).toBe(true)
    expect(save.disabled).toBe(true)
    expect(save.getAttribute('aria-describedby')).toBe(reason.id)
    expect(
      screen.getByRole<HTMLButtonElement>('button', {
        name: 'Add one to Black, size 41',
      }).disabled,
    ).toBe(true)
  })
})
