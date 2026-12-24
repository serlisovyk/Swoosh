import type { ComponentPropsWithRef } from 'react'
import { describe, expect, test } from '@jest/globals'
import { render, screen } from '@testing-library/react'
import { findViolations } from '@ui/tests/utils/accessibility'
import { ButtonLink } from './button-link'

function RouterLink({ children, ...linkProps }: ComponentPropsWithRef<'a'>) {
  return (
    <a {...linkProps} data-router>
      {children}
    </a>
  )
}

describe('ButtonLink', () => {
  test('is a plain link that looks like a button', () => {
    render(
      <ButtonLink href="/catalog" variant="orange" icon="arrow-right">
        Catalog
      </ButtonLink>,
    )

    const link = screen.getByRole('link', { name: 'Catalog' })

    expect(link.getAttribute('href')).toBe('/catalog')
    expect([...link.classList]).toEqual(['button', 'orange'])
    expect(link.querySelector('svg')).not.toBeNull()
  })

  test('renders the link component it is given', () => {
    render(
      <ButtonLink as={RouterLink} href="/catalog" className="wide">
        Catalog
      </ButtonLink>,
    )

    const link = screen.getByRole('link', { name: 'Catalog' })

    expect(link.hasAttribute('data-router')).toBe(true)
    expect(link.getAttribute('href')).toBe('/catalog')
    expect([...link.classList]).toEqual(['button', 'black', 'wide'])
  })

  test('has no accessibility violations', async () => {
    const { container } = render(
      <ButtonLink href="/catalog" icon="arrow-right">
        Catalog
      </ButtonLink>,
    )

    const violations = await findViolations(container)

    expect(violations).toEqual([])
  })
})
