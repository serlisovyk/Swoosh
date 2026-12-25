import { describe, expect, test } from '@jest/globals'
import { render, screen } from '@testing-library/react'
import { findViolations } from '@ui/tests/utils/accessibility'
import { RequiredMark } from './required-mark'

describe('RequiredMark', () => {
  test('is an asterisk hidden from screen readers', () => {
    render(<RequiredMark />)

    expect(screen.getByText('*').getAttribute('aria-hidden')).toBe('true')
  })

  test('has no accessibility violations', async () => {
    const { container } = render(<RequiredMark />)

    const violations = await findViolations(container)

    expect(violations).toEqual([])
  })
})
