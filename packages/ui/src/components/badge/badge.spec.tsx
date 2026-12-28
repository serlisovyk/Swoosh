import { describe, expect, test } from '@jest/globals'
import { render, screen } from '@testing-library/react'
import { findViolations } from '@ui/tests/utils/accessibility'
import { Badge } from './badge'

describe('Badge', () => {
  test.each([
    'black',
    'blue',
    'purple',
    'orange',
    'frost',
    'blueOutline',
    'orangeOutline',
    'greenOutline',
    'redOutline',
  ] as const)('shows its text in the %s look', (variant) => {
    render(<Badge variant={variant}>New</Badge>)

    const badge = screen.getByText('New')

    expect([...badge.classList]).toEqual(['badge', variant])
  })

  test('has no accessibility violations', async () => {
    const { container } = render(
      <>
        <Badge variant="black">New</Badge>
        <Badge variant="greenOutline">Completed</Badge>
      </>,
    )

    const violations = await findViolations(container)

    expect(violations).toEqual([])
  })
})
