import { use } from 'react'
import { describe, expect, jest, test } from '@jest/globals'
import { render, screen, within } from '@testing-library/react'

const UNFINISHED = new Promise<never>(() => {})

jest.unstable_mockModule('../blog-content', () => ({
  BlogContent: () => use(UNFINISHED),
}))

const { BlogScreen } = await import('./blog-screen')

describe('BlogScreen', () => {
  test('names the page and shows blank cards while it is read', () => {
    render(<BlogScreen searchParams={Promise.resolve({})} />)

    const breadcrumbs = screen.getByRole('navigation', { name: 'Breadcrumbs' })
    const items = within(breadcrumbs).getAllByRole('listitem')

    expect(screen.getByRole('heading', { level: 1 }).textContent).toBe('Blog')
    expect(items.map((item) => item.textContent)).toEqual([
      'Swoosh Store',
      'Blog',
    ])
    expect(screen.getByRole('list', { name: 'Loading articles' })).toBeTruthy()
  })
})
