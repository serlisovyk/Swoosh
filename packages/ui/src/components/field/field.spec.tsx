import { describe, expect, test } from '@jest/globals'
import { render, screen } from '@testing-library/react'
import { findViolations } from '@ui/tests/utils/accessibility'
import { Field } from './field'

describe('Field', () => {
  test('names the control by its label', () => {
    render(
      <Field inputId="email" label="Email">
        <input id="email" />
      </Field>,
    )

    expect(screen.getByRole('textbox', { name: 'Email' })).toBeDefined()
  })

  test('marks a required field with an asterisk left out of the name', () => {
    render(
      <Field inputId="email" label="Email" isRequired>
        <input id="email" required />
      </Field>,
    )

    const mark = screen.getByText('*')

    expect(mark.getAttribute('aria-hidden')).toBe('true')
    expect(screen.getByRole('textbox', { name: 'Email' })).toBeDefined()
  })

  test('has no asterisk when it is not required', () => {
    render(
      <Field inputId="email" label="Email">
        <input id="email" />
      </Field>,
    )

    expect(screen.queryByText('*')).toBeNull()
  })

  test('announces its error under the id of the control', () => {
    render(
      <Field inputId="email" label="Email" error="Enter an email">
        <input id="email" />
      </Field>,
    )

    const message = screen.getByRole('alert')

    expect(message.textContent).toBe('Enter an email')
    expect(message.id).toBe('email-error')
  })

  test.each([undefined, ''])('shows no message for %p', (error) => {
    render(
      <Field inputId="email" label="Email" error={error}>
        <input id="email" />
      </Field>,
    )

    expect(screen.queryByRole('alert')).toBeNull()
  })

  test.each([
    [undefined, ['field', 'box', 'wide']],
    ['line' as const, ['field', 'line', 'wide']],
  ])('takes the classes of the %s variant', (variant, classNames) => {
    const { container } = render(
      <Field inputId="email" label="Email" variant={variant} className="wide">
        <input id="email" />
      </Field>,
    )

    expect([...(container.firstElementChild?.classList ?? [])]).toEqual(
      classNames,
    )
  })

  test('has no accessibility violations', async () => {
    const { container } = render(
      <Field inputId="email" label="Email" isRequired error="Enter an email">
        <input id="email" required />
      </Field>,
    )

    const violations = await findViolations(container)

    expect(violations).toEqual([])
  })
})
