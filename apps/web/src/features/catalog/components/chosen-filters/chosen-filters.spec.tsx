import { describe, expect, test } from '@jest/globals'
import { fireEvent, render, screen } from '@testing-library/react'
import { ADDRESS, SNEAKERS } from '@/tests/constants'
import { mockRouter } from '@/tests/utils'
import type { CatalogAddress } from '../../types'

const push = await mockRouter()

const { CatalogFiltersProvider } = await import('../catalog-filters-provider')

const { ChosenFilters } = await import('./chosen-filters')

function renderChosen(address: CatalogAddress) {
  render(
    <CatalogFiltersProvider address={address}>
      <ChosenFilters categories={[SNEAKERS]} />
    </CatalogFiltersProvider>,
  )
}

describe('ChosenFilters', () => {
  test('takes away the value of the pressed button', () => {
    renderChosen({ ...ADDRESS, category: 'sneakers', sizes: ['42'], page: 3 })

    fireEvent.click(screen.getByRole('button', { name: 'Remove Size 42' }))

    expect(push).toHaveBeenCalledWith('/catalog?category=sneakers', {
      scroll: false,
    })
  })

  test('shows nothing without filters', () => {
    renderChosen(ADDRESS)

    expect(screen.queryByRole('list')).toBeNull()
    expect(screen.queryByRole('button')).toBeNull()
  })
})
