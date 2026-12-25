import { describe, expect, test } from '@jest/globals'
import { render, screen } from '@testing-library/react'
import { findViolations } from '@ui/tests/utils/accessibility'
import { FieldError } from './field-error'

describe('FieldError', () => {
  test('announces the message under the id of its control', () => {
    render(<FieldError inputId="email">Enter an email</FieldError>)

    const message = screen.getByRole('alert')

    expect(message.textContent).toBe('Enter an email')
    expect(message.id).toBe('email-error')
  })

  test('has no accessibility violations', async () => {
    const { container } = render(
      <FieldError inputId="email">Enter an email</FieldError>,
    )

    const violations = await findViolations(container)

    expect(violations).toEqual([])
  })
})
