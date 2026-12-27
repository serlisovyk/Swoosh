import { describe, expect, test } from '@jest/globals'
import { render, screen } from '@testing-library/react'
import { TIPS_PREVIEW } from '@/tests/constants'
import { mockNextImage } from '@/tests/utils'

await mockNextImage()

const { ArticleCard } = await import('./article-card')

describe('ArticleCard', () => {
  test('leads to the article under its title, with topic and date', () => {
    render(<ArticleCard article={TIPS_PREVIEW} />)

    const link = screen.getByRole('link', { name: 'Keeping white soles white' })
    const image = screen.getByRole('img', { name: 'White sneakers on a mat' })

    expect(link.getAttribute('href')).toBe('/blog/white-soles')
    expect(screen.getByRole('heading', { level: 2 })).toBeTruthy()
    expect(screen.getByText('Tips')).toBeTruthy()
    expect(screen.getByText('August 27, 2026')).toBeTruthy()
    expect(screen.queryByText('How to clean a white sole.')).toBeNull()
    expect(image.getAttribute('srcset')).toContain('cover-1920.webp')
    expect(image.getAttribute('srcset')).not.toContain('/_next/image')
  })

  test('is a level lower and tells its summary where asked', () => {
    render(<ArticleCard article={TIPS_PREVIEW} headingLevel={3} hasSummary />)

    expect(screen.getByRole('heading', { level: 3 })).toBeTruthy()
    expect(screen.getByText('How to clean a white sole.')).toBeTruthy()
  })

  test('stands without a picture when the article has no cover', () => {
    render(<ArticleCard article={{ ...TIPS_PREVIEW, cover: null }} />)

    expect(screen.queryByRole('img')).toBeNull()
    expect(screen.getByRole('link')).toBeTruthy()
  })
})
