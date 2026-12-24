import { describe, expect, test } from '@jest/globals'
import { render, screen } from '@testing-library/react'
import { findViolations } from '@ui/tests/utils/accessibility'
import { Spinner } from './spinner'

describe('Spinner', () => {
  test('tells that something is loading', () => {
    const { container } = render(<Spinner />)

    const status = screen.getByRole('status')
    const icon = container.querySelector('svg')

    expect(status.textContent).toBe('Loading')
    expect(icon?.getAttribute('aria-hidden')).toBe('true')
  })

  test('has no accessibility violations', async () => {
    const { container } = render(<Spinner />)

    const violations = await findViolations(container)

    expect(violations).toEqual([])
  })
})
