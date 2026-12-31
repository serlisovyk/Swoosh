import {
  afterEach,
  beforeAll,
  describe,
  expect,
  jest,
  test,
} from '@jest/globals'
import { act, cleanup, screen, within } from '@testing-library/react'
import { enterGuestView } from '@/shared/session'
import {
  createProductAnswer,
  createSavedPhoto,
  findInput,
  forgetGuestView,
  installDialogStubs,
  installPopoverStubs,
  pressPageButton,
  renderPanel,
  stubProductPageApi,
  typeInto,
} from '@/tests/utils'

const PRODUCT_ID = '0193a3a0-0000-7000-8000-000000000001'
const UNSAVED_NOTE = 'The sheet shows the saved product.'
const PHOTOGRAPHED = {
  oldPrice: 15_900,
  material: 'Mesh',
  country: 'Atlantis',
  releaseYear: 2026,
  photos: [createSavedPhoto('trail')],
}

async function openProduct(changes = {}, role?: null) {
  const api = stubProductPageApi(role)
  api.product.mockReturnValue(createProductAnswer('adminProduct', changes))
  renderPanel(`/products/${PRODUCT_ID}`)
  await findInput('Name')

  const sheet = screen.getByRole('region', { name: 'Printed card' })

  return { sheet, card: within(sheet) }
}

function getTexts(sheet: HTMLElement, selector: string) {
  return [...sheet.querySelectorAll(selector)].map((item) => item.textContent)
}

function stubDecoding() {
  const decoding = Promise.withResolvers<undefined>()
  const decode = jest.fn(() => decoding.promise)

  Object.defineProperty(HTMLImageElement.prototype, 'decode', {
    configurable: true,
    value: decode,
  })

  return { decode, finish: () => decoding.resolve(undefined) }
}

describe('The printed card of a product', () => {
  beforeAll(installDialogStubs)

  beforeAll(installPopoverStubs)

  afterEach(async () => {
    cleanup()
    jest.restoreAllMocks()
    Reflect.deleteProperty(HTMLImageElement.prototype, 'decode')
    await forgetGuestView()
  })

  test('holds the saved product', async () => {
    const { sheet, card } = await openProduct(PHOTOGRAPHED)

    expect(card.getByRole('img', { name: 'Swoosh Store' })).toBeDefined()
    expect(
      card.getByRole('heading', { level: 2, name: 'Trail Runner' }),
    ).toBeDefined()
    expect(card.getByText('Running, unisex')).toBeDefined()
    expect(card.getByText('$129.90')).toBeDefined()
    expect(card.getByText('was $159')).toBeDefined()
    expect(getTexts(sheet, 'li')).toEqual(['Black 40, 41', 'Sand 42.5'])
    expect(card.getByText('A pair for paths.')).toBeDefined()
    expect(getTexts(sheet, 'dt')).toEqual([
      'Material',
      'Country',
      'Release year',
    ])
    expect(getTexts(sheet, 'dd')).toEqual(['Mesh', 'Atlantis', '2026'])
    expect(card.getAllByRole('img')).toHaveLength(2)
    expect(sheet.textContent).not.toContain('stock')
  })

  test('leaves out what the product does not have', async () => {
    const { sheet, card } = await openProduct({ releaseYear: null })

    expect(card.getAllByRole('img')).toHaveLength(1)
    expect(sheet.textContent).not.toContain('was')
    expect(getTexts(sheet, 'dt')).toEqual([])
  })

  test('keeps to what is saved and says so', async () => {
    const { card } = await openProduct()

    expect(screen.queryByText(UNSAVED_NOTE)).toBeNull()

    typeInto('Name', 'Road Runner')

    expect(screen.getByText(UNSAVED_NOTE)).toBeDefined()
    expect(card.getByRole('heading', { name: 'Trail Runner' })).toBeDefined()
  })

  test('is printed once its photo is loaded', async () => {
    const print = jest.spyOn(window, 'print').mockImplementation(() => {})
    const { decode, finish } = stubDecoding()
    await openProduct(PHOTOGRAPHED)

    await pressPageButton('Print')

    expect(decode).toHaveBeenCalledTimes(1)
    expect(print).not.toHaveBeenCalled()

    await act(async () => finish())

    expect(print).toHaveBeenCalledTimes(1)
  })

  test('is printed without a photo, and for a guest', async () => {
    const print = jest.spyOn(window, 'print').mockImplementation(() => {})
    enterGuestView()
    await openProduct({}, null)

    await pressPageButton('Print')

    expect(print).toHaveBeenCalledTimes(1)
  })
})
