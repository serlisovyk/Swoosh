import { use } from 'react'
import { describe, expect, jest, test } from '@jest/globals'
import { render, screen } from '@testing-library/react'

const UNFINISHED = new Promise<never>(() => {})

jest.unstable_mockModule('./collection-products', () => ({
  CollectionProducts: () => use(UNFINISHED),
}))

const { ProductCollection } = await import('./product-collection')

const { NEW_ARRIVALS } = await import('../../constants')

describe('ProductCollection', () => {
  test('shows blank cards while its products are read', () => {
    render(<ProductCollection collection={NEW_ARRIVALS} />)

    expect(screen.getByRole('list', { name: 'Loading products' })).toBeTruthy()
  })
})
