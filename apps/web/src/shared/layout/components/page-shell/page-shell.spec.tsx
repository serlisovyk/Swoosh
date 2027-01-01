import { beforeAll, describe, expect, test } from '@jest/globals'
import { render, screen } from '@testing-library/react'
import {
  createSessionWrapper,
  installDialogStubs,
  mockNextImage,
  mockPathname,
} from '@/tests/utils'

mockPathname()
await mockNextImage()

const { PageShell } = await import('./page-shell')

const wrapper = createSessionWrapper()

describe('PageShell', () => {
  beforeAll(installDialogStubs)

  test('starts with a link that skips to the main area', () => {
    render(<PageShell>Content</PageShell>, { wrapper })

    const skipLink = screen.getByRole('link', { name: 'Skip to content' })
    const target = screen.getByRole('main')

    expect(document.querySelector('a, button, input')).toBe(skipLink)
    expect(skipLink.getAttribute('href')).toBe(`#${target.id}`)
    expect(target.getAttribute('tabindex')).toBe('-1')
  })

  test('shows the page in the main area', () => {
    render(<PageShell>Content</PageShell>, { wrapper })

    const main = screen.getByRole('main')

    expect(main.textContent).toBe('Content')
  })

  test('gives the footer the form of the newsletter', () => {
    render(
      <PageShell newsletterForm={<form aria-label="Newsletter" />}>
        Content
      </PageShell>,
      { wrapper },
    )

    const form = screen.getByRole('form', { name: 'Newsletter' })

    expect(screen.getByRole('contentinfo').contains(form)).toBe(true)
  })

  test('gives the footer the contacts', () => {
    render(
      <PageShell contacts={<address>1 Harbor Road</address>}>
        Content
      </PageShell>,
      { wrapper },
    )

    const contacts = screen.getByText('1 Harbor Road')

    expect(screen.getByRole('contentinfo').contains(contacts)).toBe(true)
  })

  test('puts the header, the footer and the notice around the page', () => {
    render(<PageShell>Content</PageShell>, { wrapper })

    expect(screen.getByRole('banner')).toBeDefined()
    expect(screen.getByRole('contentinfo')).toBeDefined()
    expect(
      screen.getByRole('region', { name: 'This site uses cookies' }),
    ).toBeDefined()
  })
})
