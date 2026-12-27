import { describe, expect, test } from '@jest/globals'
import { render, screen } from '@testing-library/react'
import { mockNextImage } from '@/tests/utils'

await mockNextImage()

const { ShopStory } = await import('./shop-story')

describe('ShopStory', () => {
  test('tells about the shop and leads to the page about it', () => {
    render(<ShopStory />)

    const heading = screen.getByRole('heading', { level: 2 })
    const link = screen.getByRole('link', { name: 'About the shop' })

    expect(heading.textContent).toBe('Online store Swoosh Store')
    expect(link.getAttribute('href')).toBe('/about')
    expect(screen.queryByRole('img')).toBeNull()
  })
})
