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
} from '@testing-library/react'
import {
  createColors,
  createRefusal,
  findProductRow,
  forgetGuestView,
  getField,
  getStock,
  installPopoverStubs,
  openStock,
  pressSave,
  renderPanel,
  stubProductsApi,
  type,
} from '@/tests/utils'

const BLACK_41 = 'size-Black-41'
const WHITE_42 = 'size-White-42'

function createSavedAnswer(...sizes: [string, number][]) {
  const changeStock = sizes.map(([id, stock]) => ({
    __typename: 'ProductSize',
    id,
    stock,
  }))

  return { data: { changeStock } }
}

function createFreshAnswer(colors: ReturnType<typeof createColors>) {
  const adminProduct = { __typename: 'Product', id: 'product-meadow', colors }

  return { data: { adminProduct } }
}

describe('StockEditor saving', () => {
  beforeAll(installPopoverStubs)

  afterEach(async () => {
    cleanup()
    jest.useRealTimers()
    jest.restoreAllMocks()
    await forgetGuestView()
  })

  test('saves every changed size in one call and shows the answer', async () => {
    const api = stubProductsApi()
    api.change.mockReturnValue(createSavedAnswer([BLACK_41, 6], [WHITE_42, 10]))

    renderPanel('/products')
    await openStock()
    type('Black, size 41', '+5')
    type('White, size 42', '10')
    const save = screen.getByRole('button', { name: 'Save stock' })
    save.focus()

    fireEvent.click(save)

    expect(await screen.findAllByText('Stock saved')).not.toHaveLength(0)
    expect(api.change).toHaveBeenCalledWith({
      input: {
        changes: [
          { sizeId: BLACK_41, change: 5 },
          { sizeId: WHITE_42, change: 10 },
        ],
      },
    })
    expect(getStock().getByText('6 in stock')).toBeDefined()
    expect(getStock().getByText('10 in stock')).toBeDefined()
    expect(getField('Black, size 41').value).toBe('')

    const row = await findProductRow('Meadow Runner')

    expect(row.getByText('19')).toBeDefined()
    expect(api.products).toHaveBeenCalledTimes(1)
    expect(document.activeElement).toBe(
      screen.getByRole('form', { name: 'Stock of Meadow Runner' }),
    )
  })

  test('sends nothing without a change and only once while it saves', async () => {
    jest.useFakeTimers({ advanceTimers: true })

    const api = stubProductsApi()
    api.change.mockReturnValue(new Promise(() => {}))

    renderPanel('/products')
    await openStock()
    const save = screen.getByRole<HTMLButtonElement>('button', {
      name: 'Save stock',
    })

    expect(save.disabled).toBe(true)

    type('Black, size 41', '+1')
    pressSave()

    await waitFor(() => expect(save.ariaBusy).toBe('true'))

    pressSave()
    fireEvent.submit(
      screen.getByRole('form', { name: 'Stock of Meadow Runner' }),
    )
    fireEvent.click(
      screen.getByRole('button', { name: 'Add one to Black, size 41' }),
    )
    await act(() => jest.advanceTimersByTimeAsync(0))

    expect(api.change).toHaveBeenCalledTimes(1)
    expect(getField('Black, size 41').readOnly).toBe(true)
    expect(getField('Black, size 41').value).toBe('+1')
  })

  test('shows why pairs can not be taken off, with the fresh stock', async () => {
    const api = stubProductsApi()
    api.change.mockReturnValue(
      createRefusal('VALIDATION_FAILED', { 'changes.1.change': 'INVALID' }),
    )
    api.stock.mockReturnValue(
      createFreshAnswer(
        createColors({ Black: { 41: 2, 42: 1 }, White: { 42: 0 } }),
      ),
    )

    renderPanel('/products')
    await openStock()
    type('Black, size 41', '+1')
    type('Black, size 42', '-3')

    pressSave()

    expect(await screen.findByText('Only 1 in stock')).toBeDefined()
    expect(
      screen.getAllByText(
        'Nothing was saved: a size does not have that many pairs',
      ),
    ).not.toHaveLength(0)
    expect(api.stock).toHaveBeenCalledWith({ id: 'product-meadow' })

    const field = getField('Black, size 42')

    expect(field.value).toBe('-3')
    expect(field.ariaInvalid).toBe('true')
    expect(document.activeElement).toBe(field)
    expect(getField('Black, size 41').value).toBe('+1')
    expect(getField('Black, size 41').ariaInvalid).toBeNull()

    const row = await findProductRow('Meadow Runner')

    expect(row.getByText('3')).toBeDefined()

    type('Black, size 42', '-1')

    expect(screen.queryByText('Only 1 in stock')).toBeNull()
  })

  test('reads the sizes anew when one is gone', async () => {
    const api = stubProductsApi()
    api.change.mockReturnValue(
      createRefusal('VALIDATION_FAILED', { 'changes.0.sizeId': 'INVALID' }),
    )
    api.stock.mockReturnValue(
      createFreshAnswer(createColors({ Black: { 42: 3 } })),
    )

    renderPanel('/products')
    await openStock()
    type('Black, size 41', '+1')
    screen.getByRole('button', { name: 'Save stock' }).focus()

    pressSave()

    expect(
      await screen.findAllByText(
        'Nothing was saved: a size is no longer there',
      ),
    ).not.toHaveLength(0)
    expect(
      screen.queryByRole('textbox', { name: 'Change of Black, size 41' }),
    ).toBeNull()

    const editor = screen.getByRole('form', { name: 'Stock of Meadow Runner' })

    await waitFor(() => expect(document.activeElement).toBe(editor))
  })

  test('marks no size with a stock it could not read anew', async () => {
    const api = stubProductsApi()
    api.change.mockReturnValue(
      createRefusal('VALIDATION_FAILED', { 'changes.0.change': 'INVALID' }),
    )
    api.stock.mockReturnValue(new TypeError('Failed to fetch'))

    renderPanel('/products')
    await openStock()
    type('Black, size 41', '-9')

    pressSave()

    expect(
      await screen.findAllByText(
        'Nothing was saved: a size does not have that many pairs',
      ),
    ).not.toHaveLength(0)
    expect(getField('Black, size 41').ariaInvalid).toBeNull()
    expect(getField('Black, size 41').value).toBe('-9')
  })

  test('keeps waiting when a saving row is opened again', async () => {
    jest.useFakeTimers({ advanceTimers: true })

    const api = stubProductsApi()
    api.change.mockReturnValue(new Promise(() => {}))

    renderPanel('/products')
    const button = await openStock()
    type('Black, size 41', '+1')
    pressSave()
    await waitFor(() => expect(api.change).toHaveBeenCalled())

    fireEvent.click(button)
    fireEvent.click(button)
    type('Black, size 42', '+1')
    pressSave()
    await act(() => jest.advanceTimersByTimeAsync(0))

    expect(api.change).toHaveBeenCalledTimes(1)
    expect(getField('Black, size 41').readOnly).toBe(true)
  })

  test('keeps the numbers after another failure', async () => {
    const api = stubProductsApi()
    api.change.mockReturnValue(createRefusal('FORBIDDEN'))

    renderPanel('/products')
    await openStock()
    type('Black, size 41', '+1')

    pressSave()

    expect(
      await screen.findAllByText('You do not have access to this.'),
    ).not.toHaveLength(0)

    expect(getField('Black, size 41').value).toBe('+1')
    expect(api.stock).not.toHaveBeenCalled()
  })
})
