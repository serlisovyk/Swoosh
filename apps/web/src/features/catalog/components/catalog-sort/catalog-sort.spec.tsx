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
})
