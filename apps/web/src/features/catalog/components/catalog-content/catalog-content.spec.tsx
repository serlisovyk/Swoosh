import {
  beforeAll,
  beforeEach,
  describe,
  expect,
  jest,
  test,
} from '@jest/globals'
import { render, screen, within } from '@testing-library/react'
import { PRODUCT_FILTERS, RUNNER, SNEAKERS } from '@/tests/constants'
import {
  createSessionWrapper,
  installDialogStubs,
  installPopoverStubs,
  mockNextImage,
  mockRouter,
} from '@/tests/utils'
import type { CatalogContentProps } from '../../types'

const getCategories = jest.fn<() => Promise<unknown>>()
const getProducts = jest.fn<(input: unknown) => Promise<unknown>>()
const getProductFilters = jest.fn<() => Promise<unknown>>()

jest.unstable_mockModule('@/features/categories', () => ({ getCategories }))

jest.unstable_mockModule('../../api', () => ({
  getProducts,
  getProductFilters,
}))

await mockNextImage()
await mockRouter()

const { CatalogContent } = await import('./catalog-content')

const wrapper = createSessionWrapper()

const USUAL_INPUT = {
  sizes: [],
  colors: [],
  materials: [],
  sort: 'NEWEST',
  page: 1,
  pageSize: 18,
}

async function renderContent({
  params,
  searchParams = Promise.resolve({}),
}: Partial<CatalogContentProps> = {}) {
  render(await CatalogContent({ params, searchParams }), { wrapper })
}

function getBreadcrumbs() {
  const breadcrumbs = screen.getByRole('navigation', { name: 'Breadcrumbs' })

  return within(breadcrumbs)
    .getAllByRole('listitem')
    .map((item) => item.textContent)
}

beforeEach(() => {
  getCategories.mockResolvedValue([SNEAKERS])
  getProducts.mockResolvedValue({ total: 1, items: [RUNNER] })
  getProductFilters.mockResolvedValue(PRODUCT_FILTERS)
})

describe('CatalogContent', () => {
  beforeAll(installDialogStubs)

  beforeAll(installPopoverStubs)

  test('shows every product under the name of the catalog', async () => {
    await renderContent()

    const heading = screen.getByRole('heading', { level: 1 })

    expect(heading.textContent).toBe('Catalog')
    expect(screen.getByText('1 product')).toBeTruthy()
    expect(getBreadcrumbs()).toEqual(['Swoosh Store', 'Catalog'])
    expect(getProducts).toHaveBeenLastCalledWith(USUAL_INPUT)
  })

  test('asks for the products of a section, its page and size', async () => {
    getProducts.mockResolvedValue({ total: 41, items: [RUNNER] })

    await renderContent({
      params: Promise.resolve({ section: 'men' }),
      searchParams: Promise.resolve({ page: '2', pageSize: '9' }),
    })

    const heading = screen.getByRole('heading', { level: 1 })

    expect(heading.textContent).toBe("Men's")
    expect(screen.getByText('41 products')).toBeTruthy()
    expect(getProducts).toHaveBeenLastCalledWith({
      ...USUAL_INPUT,
      genders: ['MEN'],
      page: 2,
      pageSize: 9,
    })
  })

  test('finds the category by its slug and names the page by it', async () => {
    await renderContent({
      params: Promise.resolve({ section: 'sale' }),
      searchParams: Promise.resolve({ category: 'sneakers' }),
    })

    const heading = screen.getByRole('heading', { level: 1 })

    expect(heading.textContent).toBe('Sneakers')
    expect(getBreadcrumbs()).toEqual(['Swoosh Store', 'Sale', 'Sneakers'])
    expect(getProducts).toHaveBeenLastCalledWith({
      ...USUAL_INPUT,
      hasDiscount: true,
      categoryIds: ['1'],
    })
  })

  test('drops a category that does not exist', async () => {
    await renderContent({
      searchParams: Promise.resolve({ category: 'sandals' }),
    })

    const sizes = screen.getByRole('link', { name: '9' })

    expect(getProducts).toHaveBeenLastCalledWith(USUAL_INPUT)
    expect(sizes.getAttribute('href')).toBe('/catalog?pageSize=9')
  })

  test('knows no other section', async () => {
    const content = renderContent({
      params: Promise.resolve({ section: 'boots' }),
    })

    await expect(content).rejects.toThrow('NEXT_HTTP_ERROR_FALLBACK;404')
  })

  test('has the filters of the API', async () => {
    await renderContent()

    expect(screen.getByRole('group', { name: 'Filters' })).toBeTruthy()
    expect(screen.getByRole('button', { name: 'Show filters' })).toBeTruthy()
  })

  test('shows the list without filters that cannot be read', async () => {
    getProductFilters.mockResolvedValue(undefined)

    await renderContent()

    expect(screen.getByRole('link', { name: 'Runner' })).toBeTruthy()
    expect(screen.queryByRole('group', { name: 'Filters' })).toBeNull()
    expect(screen.queryByRole('button', { name: 'Show filters' })).toBeNull()
  })

  test('keeps the heading when the products cannot be read', async () => {
    getProducts.mockResolvedValue(undefined)

    await renderContent()

    const heading = screen.getByRole('heading', { level: 1 })

    expect(heading.textContent).toBe('Catalog')
    expect(screen.getByRole('alert')).toBeTruthy()
    expect(screen.queryByText(/\d products?/)).toBeNull()
  })

  test('asks for no products without the list of categories', async () => {
    getCategories.mockResolvedValue(undefined)
    getProducts.mockClear()

    await renderContent()

    expect(screen.getByRole('alert')).toBeTruthy()
    expect(getProducts).not.toHaveBeenCalled()
  })

  test('names what was searched for and how much was found', async () => {
    await renderContent({
      searchParams: Promise.resolve({ search: ' <b>nike</b> ' }),
    })

    const heading = screen.getByRole('heading', { level: 1 })

    expect(heading.textContent).toBe('Search results for “<b>nike</b>”')
    expect(screen.getByText('1 product')).toBeTruthy()
    expect(getBreadcrumbs()).toEqual(['Swoosh Store', 'Catalog search'])
    expect(getProducts).toHaveBeenLastCalledWith({
      ...USUAL_INPUT,
      search: '<b>nike</b>',
      sort: undefined,
    })
  })

  test('says that a search found nothing and leads to the catalog', async () => {
    getProducts.mockResolvedValue({ total: 0, items: [] })

    await renderContent({
      searchParams: Promise.resolve({ search: 'sandals' }),
    })

    const heading = screen.getByRole('heading', { level: 1 })
    const link = screen.getByRole('link', { name: 'Go to the catalog' })

    expect(heading.textContent).toBe('Search results for “sandals”')
    expect(screen.getByText(/^Nothing was found/)).toBeTruthy()
    expect(link.getAttribute('href')).toBe('/catalog')
    expect(screen.getByRole('searchbox')).toBeTruthy()
    expect(screen.queryByRole('group', { name: 'Filters' })).toBeNull()
    expect(screen.queryByText(/\d products?/)).toBeNull()
  })

  test('keeps the filters when they leave a search with nothing', async () => {
    getProducts.mockResolvedValue({ total: 0, items: [] })

    await renderContent({
      searchParams: Promise.resolve({ search: 'nike', size: '42' }),
    })

    const reset = screen.getByRole('link', { name: 'Reset filters' })

    expect(reset.getAttribute('href')).toBe('/catalog?search=nike')
    expect(screen.getByRole('group', { name: 'Filters' })).toBeTruthy()
    expect(screen.queryByRole('link', { name: 'Go to the catalog' })).toBeNull()
  })
})
