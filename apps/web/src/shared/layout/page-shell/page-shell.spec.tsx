import { describe, expect, test } from '@jest/globals'
import { render, screen } from '@testing-library/react'
import { PageShell } from './page-shell'

describe('PageShell', () => {
  test('starts with a link that skips to the main area', () => {
    render(<PageShell>Content</PageShell>)

    const skipLink = screen.getByRole('link', { name: 'Skip to content' })
    const target = screen.getByRole('main')

    expect(document.querySelector('a, button, input')).toBe(skipLink)
    expect(skipLink.getAttribute('href')).toBe(`#${target.id}`)
    expect(target.getAttribute('tabindex')).toBe('-1')
  })

  test('shows the page in the main area', () => {
    render(<PageShell>Content</PageShell>)

    const main = screen.getByRole('main')

    expect(main.textContent).toBe('Content')
  })
})
