import {
  afterEach,
  beforeAll,
  describe,
  expect,
  jest,
  test,
} from '@jest/globals'
import { cleanup, screen, waitFor } from '@testing-library/react'
import {
  createDetailsColor,
  createProductAnswer,
  createRefusal,
  findInput,
  getInput,
  installDialogStubs,
  installPopoverStubs,
  pressPageButton,
  renderPanel,
  stubProductPageApi,
  typeInto,
} from '@/tests/utils'

const PRODUCT_ID = '0193a3a0-0000-7000-8000-000000000001'
const MESSAGE =
  'Someone changed this product while you were editing. Nothing was saved.'
const PUBLISHED = {
  publishedAt: '2026-12-01T10:00:00.000Z',
  isWithdrawn: false,
}
const THEIRS = { ...PUBLISHED, name: 'Trail Runner 2', version: 2 }
const CHANGED = createRefusal('BAD_USER_INPUT', { version: 'CHANGED' })

async function meetConflict() {
  const api = stubProductPageApi()
  api.product.mockReturnValueOnce(
    createProductAnswer('adminProduct', PUBLISHED),
  )
  api.product.mockReturnValue(createProductAnswer('adminProduct', THEIRS))
  api.update.mockReturnValueOnce(CHANGED)
  renderPanel(`/products/${PRODUCT_ID}`)
  await findInput('Name')

  typeInto('Price, $', '99')
  await pressPageButton('Save changes')
  await screen.findByText(MESSAGE)

  return api
}

describe('Two people who change one product', () => {
  beforeAll(installDialogStubs)

  beforeAll(installPopoverStubs)

  afterEach(() => {
    cleanup()
    jest.restoreAllMocks()
  })

  test('keeps what was typed and asks what to do', async () => {
    await meetConflict()

    expect(getInput('Price, $').value).toBe('99')
    expect(getInput('Name').value).toBe('Trail Runner')
    expect(
      screen.getByRole('button', { name: 'Show the new version' }),
    ).toBeDefined()
    expect(
      screen.getByRole('button', { name: 'Save mine anyway' }),
    ).toBeDefined()
  })

  test('shows the new version and drops the typed changes', async () => {
    await meetConflict()

    await pressPageButton('Show the new version')

    await waitFor(() => expect(getInput('Name').value).toBe('Trail Runner 2'))

    expect(getInput('Price, $').value).toBe('129.90')
    expect(screen.queryByText(MESSAGE)).toBeNull()
    expect(
      screen.queryByRole('button', { name: 'Save mine anyway' }),
    ).toBeNull()
    expect(document.activeElement?.textContent).toBe('On sale')
  })

  test('saves only the typed changes over the newest version', async () => {
    const api = await meetConflict()
    api.update.mockReturnValue(
      createProductAnswer('updateProduct', {
        ...THEIRS,
        price: 9900,
        version: 3,
      }),
    )

    await pressPageButton('Save mine anyway')

    expect(api.update).toHaveBeenLastCalledWith({
      id: PRODUCT_ID,
      input: { price: 9900, version: 2 },
    })
    expect(getInput('Name').value).toBe('Trail Runner 2')
    expect(screen.queryByText(MESSAGE)).toBeNull()
    expect(
      screen.queryByRole('button', { name: 'Show the new version' }),
    ).toBeNull()
  })

  test('adds anew a color that the other person removed', async () => {
    const api = await meetConflict()
    api.product.mockReturnValue(
      createProductAnswer('adminProduct', {
        ...THEIRS,
        colors: [createDetailsColor('Black', '#000000', [[40, 0]])],
      }),
    )
    api.update.mockReturnValue(
      createProductAnswer('updateProduct', { ...THEIRS, version: 3 }),
    )
    typeInto('Sizes of color 2', '42.5, 43')

    await pressPageButton('Save mine anyway')

    expect(api.update).toHaveBeenLastCalledWith({
      id: PRODUCT_ID,
      input: {
        price: 9900,
        version: 2,
        colors: [
          {
            id: 'color-black',
            name: 'Black',
            hex: '#000000',
            sizes: [40, 41],
          },
          { id: null, name: 'Sand', hex: '#d8c7a3', sizes: [42.5, 43] },
        ],
      },
    })
    expect(document.activeElement?.textContent).toBe('On sale')
  })

  test('saves nothing while the new version is read', async () => {
    const api = await meetConflict()
    api.product.mockReturnValueOnce(new Promise(() => {}))

    await pressPageButton('Show the new version')
    await pressPageButton('Save mine anyway')

    expect(api.update).toHaveBeenCalledTimes(1)
  })

  test('asks again when the product was changed once more', async () => {
    const api = await meetConflict()
    api.update.mockReturnValueOnce(CHANGED)

    await pressPageButton('Save mine anyway')

    expect(await screen.findByText(MESSAGE)).toBeDefined()
    expect(getInput('Price, $').value).toBe('99')
  })

  test('shows the state the other person left', async () => {
    const api = stubProductPageApi()
    api.product.mockReturnValueOnce(
      createProductAnswer('adminProduct', PUBLISHED),
    )
    api.product.mockReturnValue(
      createProductAnswer('adminProduct', {
        ...THEIRS,
        isWithdrawn: true,
      }),
    )
    api.update.mockReturnValue(CHANGED)
    renderPanel(`/products/${PRODUCT_ID}`)
    await findInput('Name')
    typeInto('Price, $', '99')

    await pressPageButton('Save changes')

    expect(await screen.findByText('Withdrawn')).toBeDefined()
    expect(
      screen.getByRole('button', { name: 'Put back on sale' }),
    ).toBeDefined()
  })
})
