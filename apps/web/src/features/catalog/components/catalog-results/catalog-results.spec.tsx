import { describe, expect, test } from '@jest/globals'
import { render, screen, within } from '@testing-library/react'
import { RUNNER } from '@/tests/constants'
import { mockNextImage } from '@/tests/utils'

await mockNextImage()

const { CatalogResults } = await import('./catalog-results')

const SECTION = { title: 'Catalog', path: '/catalog', filter: {} }

const ADDRESS = { section: SECTION, category: undefined, page: 1, pageSize: 18 }

const PRODUCTS = { total: 41, items: [RUNNER] }

describe('CatalogResults', () => {
  test('shows how many of the products are shown, and their cards', () => {
    render(<CatalogResults address={ADDRESS} products={PRODUCTS} />)

    expect(screen.getByText('Shown 1 of 41 products')).toBeTruthy()
    expect(screen.getByRole('link', { name: 'Runner' })).toBeTruthy()
    expect(screen.getByRole('img').getAttribute('loading')).toBe('eager')
  })

  test('links to the other pages of the same list', () => {
    const address = { ...ADDRESS, category: 'running', pageSize: 9 }

    render(<CatalogResults address={address} products={PRODUCTS} />)

    const link = screen.getByRole('link', { name: 'Page 2' })

    expect(link.getAttribute('href')).toBe(
      '/catalog?category=running&page=2&pageSize=9',
    )
  })

  test('offers the sizes of a page, each from the first page', () => {
    const address = { ...ADDRESS, page: 3 }

    render(<CatalogResults address={address} products={PRODUCTS} />)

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

    render(
      <CatalogResults address={address} products={{ total: 41, items: [] }} />,
    )

    const link = screen.getByRole('link', { name: 'Go to the first page' })

    expect(screen.getByText('Nothing found')).toBeTruthy()
    expect(link.getAttribute('href')).toBe('/catalog?pageSize=9')
    expect(screen.queryByRole('navigation')).toBeNull()
  })

  test('says that there are no products', () => {
    render(
      <CatalogResults address={ADDRESS} products={{ total: 0, items: [] }} />,
    )

    expect(screen.getByText('No products here yet.')).toBeTruthy()
    expect(screen.queryByRole('link')).toBeNull()
  })

  test('says that the products could not be loaded', () => {
    render(<CatalogResults address={ADDRESS} products={undefined} />)

    expect(screen.getByRole('alert').textContent).toBe(
      'The products could not be loaded.',
    )
  })
})
