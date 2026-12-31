import {
  afterEach,
  beforeAll,
  describe,
  expect,
  jest,
  test,
} from '@jest/globals'
import { cleanup, fireEvent, screen, waitFor } from '@testing-library/react'
import { enterGuestView } from '@/shared/session'
import {
  BOOTS_ID,
  createProduct,
  createProductsAnswer,
  findProductRow,
  forgetGuestView,
  installPopoverStubs,
  renderPanel,
  stubDownloads,
  stubProductsApi,
} from '@/tests/utils'

function getDownload() {
  return screen.getByRole<HTMLButtonElement>('button', {
    name: 'Download CSV',
  })
}

describe('ProductList and its file', () => {
  beforeAll(installPopoverStubs)

  afterEach(async () => {
    cleanup()
    jest.useRealTimers()
    jest.restoreAllMocks()
    await forgetGuestView()
  })

  test('saves every page of what the address asks for', async () => {
    jest.useFakeTimers({
      advanceTimers: true,
      now: new Date(2026, 11, 31, 12),
    })
    const downloads = stubDownloads()
    const api = stubProductsApi()
    api.products.mockReturnValue(createProductsAnswer([createProduct()], 100))

    renderPanel(
      `/products?state=withdrawn&search=mea&category=${BOOTS_ID}&gender=men&stock=low&sort=price-desc&page=2`,
    )

    await findProductRow('Meadow Runner')
    fireEvent.click(getDownload())

    await waitFor(async () => expect(await downloads.read()).toHaveLength(1))

    const [file] = await downloads.read()

    expect(file?.name).toBe('products-2026-12-31.csv')
    expect(file?.text).toBe('Name\r\n')
    expect(api.csv).toHaveBeenCalledWith({
      input: {
        isWithdrawn: true,
        isDraft: false,
        search: 'mea',
        categoryId: BOOTS_ID,
        gender: 'MEN',
        stock: 'LOW',
        sort: 'PRICE_DESC',
      },
      separator: 'COMMA',
    })
  })

  test('saves the file for a guest too', async () => {
    const downloads = stubDownloads()
    stubProductsApi(null)
    enterGuestView()

    renderPanel('/products')

    await findProductRow('Meadow Runner')
    fireEvent.click(getDownload())

    await waitFor(async () => expect(await downloads.read()).toHaveLength(1))
  })

  test('is off with a reason when there are no products', async () => {
    const api = stubProductsApi()
    api.products.mockReturnValue(createProductsAnswer([]))

    renderPanel('/products')

    await screen.findByText('No products yet')

    const reasonId = getDownload().getAttribute('aria-describedby')

    expect(getDownload().disabled).toBe(true)
    expect(document.getElementById(reasonId ?? '')?.textContent).toBe(
      'There is nothing to download: the list is empty.',
    )
  })
})
