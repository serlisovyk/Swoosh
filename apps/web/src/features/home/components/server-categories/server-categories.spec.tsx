import { describe, expect, jest, test } from '@jest/globals'
import { render, screen } from '@testing-library/react'
import { SNEAKERS } from '@/tests/constants'

const getCategories = jest.fn<() => Promise<unknown>>()

jest.unstable_mockModule('@/features/categories', () => ({ getCategories }))

const { ServerCategories } = await import('./server-categories')

describe('ServerCategories', () => {
  test('lists what the server reads', async () => {
    getCategories.mockResolvedValue([SNEAKERS])

    render(await ServerCategories())

    expect(screen.getByRole('listitem').textContent).toBe('Sneakers')
  })

  test('says that the list is not there', async () => {
    getCategories.mockResolvedValue(undefined)

    render(await ServerCategories())

    expect(screen.getByRole('alert').textContent).toBe(
      'The categories could not be loaded.',
    )
  })
})
