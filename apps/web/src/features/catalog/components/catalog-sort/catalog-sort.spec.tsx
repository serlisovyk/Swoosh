import { beforeAll, describe, expect, test } from '@jest/globals'
import { fireEvent, render, screen } from '@testing-library/react'
import { ADDRESS } from '@/tests/constants'
import { installPopoverStubs, mockRouter } from '@/tests/utils'

const push = await mockRouter()

const { CatalogFiltersProvider } = await import('../catalog-filters-provider')

const { CatalogSort } = await import('./catalog-sort')

describe('CatalogSort', () => {
  beforeAll(installPopoverStubs)

  test('sorts the list from its first page', () => {
    render(
      <CatalogFiltersProvider address={{ ...ADDRESS, page: 4 }}>
        <CatalogSort />
      </CatalogFiltersProvider>,
    )

    const sort = screen.getByRole('combobox', { name: 'Sort:' })

    expect(sort.textContent).toBe('Newest first')

    fireEvent.click(screen.getByRole('option', { name: 'Price: low to high' }))

    expect(push).toHaveBeenCalledWith('/catalog?sort=price-asc', {
      scroll: false,
    })
  })

  test('sorts by the rating of the products', () => {
    render(
      <CatalogFiltersProvider address={ADDRESS}>
        <CatalogSort />
      </CatalogFiltersProvider>,
    )

    fireEvent.click(screen.getByRole('option', { name: 'Top rated' }))

    expect(push).toHaveBeenLastCalledWith('/catalog?sort=rating', {
      scroll: false,
    })
  })

  test('names the usual order of a search and sorts it another way', () => {
    const address = { ...ADDRESS, search: 'nike', sort: 'relevance' as const }

    render(
      <CatalogFiltersProvider address={address}>
        <CatalogSort />
      </CatalogFiltersProvider>,
    )

    const sort = screen.getByRole('combobox', { name: 'Sort:' })

    expect(sort.textContent).toBe('Most relevant')

    fireEvent.click(screen.getByRole('option', { name: 'Newest first' }))

    expect(push).toHaveBeenLastCalledWith('/catalog?search=nike&sort=newest', {
      scroll: false,
    })
  })
})
