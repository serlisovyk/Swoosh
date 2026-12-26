import { beforeAll, describe, expect, jest, test } from '@jest/globals'
import { render, screen } from '@testing-library/react'
import { SNEAKERS } from '@/tests/constants'
import {
  createSessionWrapper,
  installDialogStubs,
  mockPathname,
} from '@/tests/utils'
import type { getCategories } from '../../api'

const readCategories = jest.fn<typeof getCategories>()

jest.unstable_mockModule('../../api', () => ({
  getCategories: readCategories,
}))

mockPathname()

const { CategoriesMenu } = await import('./categories-menu')

const wrapper = createSessionWrapper()

describe('CategoriesMenu', () => {
  beforeAll(installDialogStubs)

  test('has a link to each category of the API', async () => {
    readCategories.mockResolvedValue([SNEAKERS])

    render(await CategoriesMenu(), { wrapper })

    const link = screen.getByRole('link', { name: 'Sneakers' })

    expect(link.getAttribute('href')).toBe('/catalog?category=sneakers')
  })

  test('leads to the whole catalog when the API cannot be read', async () => {
    readCategories.mockResolvedValue(undefined)

    render(await CategoriesMenu(), { wrapper })

    const link = screen.getByRole('link', { name: 'All products' })

    expect(link.getAttribute('href')).toBe('/catalog')
    expect(screen.queryByRole('link', { name: 'Sneakers' })).toBeNull()
  })
})
