import { Suspense, use, useState } from 'react'
import { beforeEach, describe, expect, test } from '@jest/globals'
import { fireEvent, render, screen } from '@testing-library/react'
import { ADDRESS } from '@/tests/constants'
import { mockRouter } from '@/tests/utils'

const push = await mockRouter()

const { CatalogFiltersProvider } = await import('./catalog-filters-provider')

const { CatalogUpdating } = await import('../catalog-updating')

const { CheckboxFilter } = await import('../checkbox-filter')

const { COLOR_GROUP } = await import('../../constants')

const UNFINISHED = new Promise<never>(() => {})

interface ListProps {
  isLoading: boolean
}

function NewList({ isLoading }: ListProps) {
  if (isLoading) use(UNFINISHED)

  return null
}

function Catalog() {
  const [isLoading, setIsLoading] = useState(false)

  push.mockImplementation(() => setIsLoading(true))

  return (
    <Suspense>
      <CatalogFiltersProvider address={{ ...ADDRESS, page: 5 }}>
        <CatalogUpdating>
          <CheckboxFilter group={COLOR_GROUP} options={['Black', 'White']} />
        </CatalogUpdating>
      </CatalogFiltersProvider>
      <NewList isLoading={isLoading} />
    </Suspense>
  )
}

function getColor(name: string) {
  return screen.getByRole<HTMLInputElement>('checkbox', { name })
}

function getList() {
  return screen.getByRole('group', { name: 'Color' }).parentElement
}

beforeEach(() => void push.mockReset())

describe('CatalogFiltersProvider', () => {
  test('opens the first page of the new list without scrolling up', () => {
    render(<Catalog />)

    fireEvent.click(getColor('Black'))

    expect(push).toHaveBeenCalledWith('/catalog?color=Black', {
      scroll: false,
    })
  })

  test('shows the choice at once and the old list as updating', () => {
    render(<Catalog />)

    expect(getList()?.getAttribute('aria-busy')).toBe('false')

    fireEvent.click(getColor('Black'))

    expect(getColor('Black').checked).toBe(true)
    expect(getList()?.getAttribute('aria-busy')).toBe('true')
  })

  test('keeps the first choice when a second comes before the list', () => {
    render(<Catalog />)

    fireEvent.click(getColor('Black'))
    fireEvent.click(getColor('White'))

    expect(push).toHaveBeenLastCalledWith('/catalog?color=Black&color=White', {
      scroll: false,
    })
  })

  test('takes a chosen value away', () => {
    const address = { ...ADDRESS, colors: ['Black'] }

    render(
      <CatalogFiltersProvider address={address}>
        <CheckboxFilter group={COLOR_GROUP} options={['Black']} />
      </CatalogFiltersProvider>,
    )

    fireEvent.click(getColor('Black'))

    expect(push).toHaveBeenCalledWith('/catalog', { scroll: false })
  })
})
