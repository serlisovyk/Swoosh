import { beforeAll, beforeEach, describe, expect, test } from '@jest/globals'
import { fireEvent, render, screen } from '@testing-library/react'
import { ADDRESS, BOOTS, SNEAKERS } from '@/tests/constants'
import { installPopoverStubs, mockRouter } from '@/tests/utils'
import type { CatalogAddress } from '../../types'

const push = await mockRouter()

const { CatalogFiltersProvider } = await import('../catalog-filters-provider')

const { FilterBar } = await import('./filter-bar')

const OPTIONS = {
  categories: [SNEAKERS, BOOTS],
  sizes: ['42', '43'],
  colors: ['Black', 'White'],
  materials: [],
  price: { min: 39, max: 219 },
}

function renderBar(address: CatalogAddress = ADDRESS) {
  render(
    <CatalogFiltersProvider address={address}>
      <FilterBar options={OPTIONS} />
    </CatalogFiltersProvider>,
  )
}

function typePrice(name: string, price: string) {
  const field = screen.getByRole('textbox', { name })

  fireEvent.focus(field)
  fireEvent.change(field, { target: { value: price } })
  fireEvent.blur(field)
}

describe('FilterBar', () => {
  beforeAll(installPopoverStubs)

  beforeEach(() => void push.mockClear())

  test('names the choice of each filter that has values', () => {
    renderBar({ ...ADDRESS, sizes: ['42'], colors: ['Black', 'White'] })

    expect(screen.getByRole('button', { name: /^Size/ }).textContent).toBe(
      'Size42 (EU)',
    )
    expect(screen.getByRole('button', { name: /^Color/ }).textContent).toBe(
      'Color2 selected',
    )
    expect(screen.queryByRole('button', { name: /^Material/ })).toBeNull()
  })

  test('chooses one category, or all of them', () => {
    renderBar({ ...ADDRESS, category: 'sneakers' })

    fireEvent.click(screen.getByRole('option', { name: 'All categories' }))

    expect(push).toHaveBeenCalledWith('/catalog', { scroll: false })
  })

  test('writes a price once it is chosen', () => {
    renderBar()

    typePrice('Price from', '50')

    expect(push).toHaveBeenCalledWith('/catalog?minPrice=50', {
      scroll: false,
    })
  })

  test('writes no price that is the edge of the range', () => {
    renderBar({ ...ADDRESS, minPrice: 50, maxPrice: 100 })

    typePrice('Price to', '219')

    expect(push).toHaveBeenCalledWith('/catalog?minPrice=50', {
      scroll: false,
    })
  })

  test('resets every filter and keeps the sort', () => {
    renderBar({ ...ADDRESS, sizes: ['42'], minPrice: 50, sort: 'oldest' })

    fireEvent.click(screen.getByRole('button', { name: 'Reset all' }))

    expect(push).toHaveBeenCalledWith('/catalog?sort=oldest', {
      scroll: false,
    })
  })

  test('has nothing to reset without filters', () => {
    renderBar()

    expect(screen.queryByRole('button', { name: 'Reset all' })).toBeNull()
  })
})
