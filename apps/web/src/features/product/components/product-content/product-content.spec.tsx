import {
  beforeAll,
  beforeEach,
  describe,
  expect,
  jest,
  test,
} from '@jest/globals'
import { render, screen, within } from '@testing-library/react'
import { EMPTY_CART, RUNNER_PRODUCT } from '@/tests/constants'
import {
  createApiClient,
  createSessionWrapper,
  installDialogStubs,
  mockNextImage,
} from '@/tests/utils'

const getProduct = jest.fn<(slug: string) => Promise<unknown>>()

jest.unstable_mockModule('../../api', () => ({ getProduct }))

jest.unstable_mockModule('@/features/reviews', () => ({
  ProductReviews: ({ productId }: { productId: string }) => (
    <p>Reviews of {productId}</p>
  ),
}))

await mockNextImage()

const { ProductContent } = await import('./product-content')

async function renderContent() {
  const params = Promise.resolve({ slug: 'runner' })

  const api = createApiClient()
  api.answer.mockReturnValue({ data: { cart: EMPTY_CART } })

  render(await ProductContent({ params }), {
    wrapper: createSessionWrapper(undefined, api),
  })
}

function readData() {
  const scripts = document.querySelectorAll(
    'script[type="application/ld+json"]',
  )

  return [...scripts].map((script) => script.innerHTML).join()
}

beforeAll(installDialogStubs)

beforeEach(() => void getProduct.mockResolvedValue(RUNNER_PRODUCT))

describe('ProductContent', () => {
  test('shows the name, the description and the price of the product', async () => {
    await renderContent()

    const heading = screen.getByRole('heading', { level: 1 })
    const link = screen.getByRole('link', { name: 'Full description' })
    const details = document.getElementById('product-details')

    expect(getProduct).toHaveBeenLastCalledWith('runner')
    expect(heading.textContent).toBe('Runner')
    expect(screen.getByText('$79')).toBeTruthy()
    expect(screen.getAllByText('A light pair for long runs.')).toHaveLength(2)
    expect(link.getAttribute('href')).toBe('#product-details')
    expect(details?.querySelector('[role="tablist"]')).toBeTruthy()
  })

  test('leads home, to the catalog and to the category', async () => {
    await renderContent()

    const breadcrumbs = screen.getByRole('navigation', { name: 'Breadcrumbs' })
    const links = within(breadcrumbs).getAllByRole('link')

    expect(links.map((link) => link.getAttribute('href'))).toEqual([
      '/',
      '/catalog',
      '/catalog?category=sneakers',
    ])
    expect(within(breadcrumbs).getByText('Runner')).toBeTruthy()
  })

  test('has tabs of the description, characteristics and reviews', async () => {
    await renderContent()

    const tabs = screen.getAllByRole('tab')

    expect(tabs.map((tab) => tab.textContent)).toEqual([
      'Description',
      'Characteristics',
      'Reviews',
    ])
    expect(screen.getByText('Portugal')).toBeTruthy()
    expect(screen.getByText('Reviews of 1')).toBeTruthy()
  })

  test('shows the badges of the product', async () => {
    getProduct.mockResolvedValue({
      ...RUNNER_PRODUCT,
      isNew: true,
      colors: [],
    })

    await renderContent()

    expect(screen.getByText('New')).toBeTruthy()
    expect(screen.getByText('Out of stock')).toBeTruthy()
  })

  test('is in stock while any size of any color has pairs', async () => {
    await renderContent()

    expect(screen.queryByText('Out of stock')).toBeNull()
  })

  test('says that a withdrawn product is no longer on sale', async () => {
    getProduct.mockResolvedValue({
      ...RUNNER_PRODUCT,
      isNew: true,
      isWithdrawn: true,
    })

    await renderContent()

    expect(screen.getByText('No longer on sale')).toBeTruthy()
    expect(screen.getByRole('list', { name: 'Colors' })).toBeTruthy()
    expect(screen.queryByRole('radio')).toBeNull()
    expect(screen.queryByText('$79')).toBeNull()
    expect(screen.queryByText('New')).toBeNull()
    expect(screen.queryByRole('button', { name: /to favorites/ })).toBeNull()
  })

  test('has the heart of the product', async () => {
    await renderContent()

    expect(
      screen.getByRole('button', { name: 'Add Runner to favorites' }),
    ).toBeTruthy()
  })

  test('leaves out a photo without copies', async () => {
    const photos = RUNNER_PRODUCT.photos.map((photo) => ({
      ...photo,
      sizes: [],
    }))

    getProduct.mockResolvedValue({ ...RUNNER_PRODUCT, photos })

    await renderContent()

    expect(screen.getByText('No photo')).toBeTruthy()
    expect(screen.queryByRole('img')).toBeNull()
  })

  test('describes the product and the way to it to search engines', async () => {
    await renderContent()

    const data = readData()

    expect(data).toContain('"@type":"Product"')
    expect(data).toContain('"@type":"BreadcrumbList"')
  })

  test('offers no withdrawn product to search engines', async () => {
    getProduct.mockResolvedValue({ ...RUNNER_PRODUCT, isWithdrawn: true })

    await renderContent()

    const data = readData()

    expect(data).not.toContain('"@type":"Product"')
    expect(data).toContain('"@type":"BreadcrumbList"')
  })

  test('says that the product could not be loaded', async () => {
    getProduct.mockResolvedValue(undefined)

    await renderContent()

    expect(screen.getByRole('alert').textContent).toBe(
      'The product could not be loaded.',
    )
  })
})
