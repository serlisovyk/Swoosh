import { use } from 'react'
import { describe, expect, jest, test } from '@jest/globals'
import { render, screen } from '@testing-library/react'

const UNFINISHED = new Promise<never>(() => {})

jest.unstable_mockModule('./recent-articles', () => ({
  RecentArticles: () => use(UNFINISHED),
}))

const { LatestArticles } = await import('./latest-articles')

describe('LatestArticles', () => {
  test('shows blank cards while the articles are read', () => {
    render(<LatestArticles />)

    const list = screen.getByRole('list', { name: 'Loading articles' })

    expect(list.getAttribute('aria-busy')).toBe('true')
  })
})
