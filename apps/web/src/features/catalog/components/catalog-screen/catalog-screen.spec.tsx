import { use } from 'react'
import { describe, expect, jest, test } from '@jest/globals'
import { render, screen } from '@testing-library/react'

const UNFINISHED = new Promise<never>(() => {})

jest.unstable_mockModule('../catalog-content', () => ({
  CatalogContent: () => use(UNFINISHED),
}))

const { CatalogScreen } = await import('./catalog-screen')

describe('CatalogScreen', () => {
  test('shows blank cards while the catalog is read', () => {
    render(<CatalogScreen searchParams={Promise.resolve({})} />)

    expect(screen.getByRole('list', { name: 'Loading products' })).toBeTruthy()
  })
})
