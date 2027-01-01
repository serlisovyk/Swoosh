import { beforeAll, describe, expect, test } from '@jest/globals'
import { render, screen, within } from '@testing-library/react'
import { ADDRESS, RUNNER } from '@/tests/constants'
import {
  createSessionWrapper,
  installPopoverStubs,
  mockNextImage,
  mockRouter,
} from '@/tests/utils'
import type { CatalogResultsProps } from '../../types'

await mockNextImage()
await mockRouter()

const { CatalogFiltersProvider } = await import('../catalog-filters-provider')

const { CatalogResults } = await import('./catalog-results')

const wrapper = createSessionWrapper()

const PRODUCTS = { total: 41, items: [RUNNER] }

function renderResults({ address, products }: CatalogResultsProps) {
  render(
    <CatalogFiltersProvider address={address}>
      <CatalogResults address={address} products={products} />
    </CatalogFiltersProvider>,
    { wrapper },
  )
}

describe('CatalogResults', () => {
  beforeAll(installPopoverStubs)

  test('shows how many of the products are shown, and their cards', () => {
    renderResults({ address: ADDRESS, products: PRODUCTS })

    expect(screen.getByText('Shown 1 of 41 products')).toBeTruthy()
    expect(screen.getByRole('link', { name: 'Runner' })).toBeTruthy()
    expect(screen.getByRole('img').getAttribute('loading')).toBe('eager')
  })

  test('links to the other pages of the same list', () => {
    const address = { ...ADDRESS, category: 'running', pageSize: 9 }

    renderResults({ address: address, products: PRODUCTS })

    const link = screen.getByRole('link', { name: 'Page 2' })

    expect(link.getAttribute('href')).toBe(
      '/catalog?category=running&page=2&pageSize=9',
    )
  })

  test('offers the sizes of a page, each from the first page', () => {
    const address = { ...ADDRESS, page: 3 }

    renderResults({ address: address, products: PRODUCTS })

    const sizes = within(
      screen.getByRole('navigation', { name: 'Products per page' }),
    ).getAllByRole('link')

    expect(sizes.map((link) => link.textContent)).toEqual([
      '9',
      '12',
      '18',
      '24',
    ])
    expect(sizes.map((link) => link.getAttribute('href'))).toEqual([
      '/catalog?pageSize=9',
      '/catalog?pageSize=12',
      '/catalog',
      '/catalog?pageSize=24',
    ])
    expect(sizes.map((link) => link.getAttribute('aria-current'))).toEqual([
      null,
      null,
      'true',
      null,
    ])
  })

  test('leads to the first page from a page past the last', () => {
    const address = { ...ADDRESS, page: 9, pageSize: 9 }

    renderResults({ address: address, products: { total: 41, items: [] } })

    const link = screen.getByRole('link', { name: 'Go to the first page' })

    expect(screen.getByText('Nothing found')).toBeTruthy()
    expect(link.getAttribute('href')).toBe('/catalog?pageSize=9')
    expect(screen.queryByRole('navigation')).toBeNull()
  })

  test('says that there are no products', () => {
    renderResults({ address: ADDRESS, products: { total: 0, items: [] } })

    expect(screen.getByText('No products here yet.')).toBeTruthy()
    expect(screen.queryByRole('link')).toBeNull()
  })

  test('offers to reset the filters that nothing matches', () => {
    const address = { ...ADDRESS, colors: ['Pink'], sort: 'oldest' as const }

    renderResults({ address, products: { total: 0, items: [] } })

    const link = screen.getByRole('link', { name: 'Reset filters' })

    expect(screen.getByText('Nothing matches these filters.')).toBeTruthy()
    expect(link.getAttribute('href')).toBe('/catalog?sort=oldest')
  })

  test('says that the products could not be loaded', () => {
    renderResults({ address: ADDRESS, products: undefined })

    expect(screen.getByRole('alert').textContent).toBe(
      'The products could not be loaded.',
    )
  })
})
