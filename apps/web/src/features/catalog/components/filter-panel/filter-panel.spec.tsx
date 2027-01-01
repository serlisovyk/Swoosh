import { beforeAll, describe, expect, test } from '@jest/globals'
import { fireEvent, render, screen, within } from '@testing-library/react'
import { ADDRESS, SNEAKERS } from '@/tests/constants'
import {
  installDialogStubs,
  installPopoverStubs,
  mockRouter,
} from '@/tests/utils'

await mockRouter()

const { CatalogFiltersProvider } = await import('../catalog-filters-provider')

const { FilterPanel } = await import('./filter-panel')

const OPTIONS = {
  categories: [SNEAKERS],
  sizes: ['42'],
  colors: [],
  materials: ['Knit'],
  price: undefined,
}

function renderPanel(total: number | undefined) {
  render(
    <CatalogFiltersProvider address={{ ...ADDRESS, sizes: ['42'] }}>
      <FilterPanel options={OPTIONS} total={total} />
    </CatalogFiltersProvider>,
  )

  fireEvent.click(screen.getByRole('button', { name: 'Show filters' }))

  return screen.getByRole('dialog', { name: 'Filters' })
}

describe('FilterPanel', () => {
  beforeAll(installDialogStubs)

  beforeAll(installPopoverStubs)

  test('has the same filters, each in a section', () => {
    const panel = renderPanel(3)

    expect(
      within(panel).getByRole('combobox', { name: 'Category' }),
    ).toBeTruthy()
    expect(within(panel).getByText('Size: 42 (EU)')).toBeTruthy()
    expect(within(panel).getByText('Material: Any')).toBeTruthy()
    expect(within(panel).queryByText(/^Color/)).toBeNull()
  })

  test.each([
    [3, 'Show 3 products'],
    [undefined, 'Show products'],
  ])('closes by the button of %s products', (total, name) => {
    const panel = renderPanel(total)

    fireEvent.click(within(panel).getByRole('button', { name }))

    expect(screen.queryByRole('dialog')).toBeNull()
  })
})
