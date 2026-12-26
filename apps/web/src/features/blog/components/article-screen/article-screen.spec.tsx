import { use } from 'react'
import { describe, expect, jest, test } from '@jest/globals'
import { render, screen } from '@testing-library/react'

const UNFINISHED = new Promise<never>(() => {})

jest.unstable_mockModule('../article-content', () => ({
  ArticleContent: () => use(UNFINISHED),
}))

const { ArticleScreen } = await import('./article-screen')

describe('ArticleScreen', () => {
  test('shows blank boxes while the article is read', () => {
    render(<ArticleScreen params={Promise.resolve({ slug: 'white-soles' })} />)

    const skeleton = screen.getByRole('region', { name: 'Loading article' })

    expect(skeleton.getAttribute('aria-busy')).toBe('true')
  })
})
