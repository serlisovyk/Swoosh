import { describe, expect, test } from '@jest/globals'
import { render, screen } from '@testing-library/react'
import { mockNextImage } from '@/tests/utils'

await mockNextImage()

const { SeasonBanner } = await import('./season-banner')

describe('SeasonBanner', () => {
  test('names the hit of the season and leads to the best sellers', () => {
    render(<SeasonBanner />)

    const heading = screen.getByRole('heading', { level: 2 })
    const link = screen.getByRole('link', { name: 'Shop best sellers' })

    expect(heading.textContent).toBe('Hit of the season')
    expect(link.getAttribute('href')).toBe('/catalog/hits')
    expect(screen.queryByRole('img')).toBeNull()
  })
})
