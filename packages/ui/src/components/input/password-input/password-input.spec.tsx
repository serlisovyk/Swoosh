import type { SubmitEvent } from 'react'
import { describe, expect, jest, test } from '@jest/globals'
import { fireEvent, render, screen } from '@testing-library/react'
import { findViolations } from '@ui/tests/utils/accessibility'
import { PasswordInput } from './password-input'

function getInput() {
  return screen.getByLabelText<HTMLInputElement>('Password')
}

function getToggle() {
  return screen.getByRole<HTMLButtonElement>('button', {
    name: 'Show password',
  })
}

describe('PasswordInput', () => {
  test('hides what is typed at first', () => {
    render(<PasswordInput label="Password" autoComplete="new-password" />)

    expect(getInput().type).toBe('password')
    expect(getInput().autocomplete).toBe('new-password')
    expect(getToggle().getAttribute('aria-pressed')).toBe('false')
  })

  test('shows and hides the password by its button', () => {
    render(<PasswordInput label="Password" defaultValue="qwerty1235" />)

    fireEvent.click(getToggle())

    expect(getInput().type).toBe('text')
    expect(getInput().value).toBe('qwerty1235')
    expect(getToggle().getAttribute('aria-pressed')).toBe('true')

    fireEvent.click(getToggle())

    expect(getInput().type).toBe('password')
  })

  test('does not let the shown password be corrected', () => {
    render(<PasswordInput label="Password" />)

    expect(getInput().getAttribute('spellcheck')).toBe('false')
    expect(getInput().getAttribute('autocapitalize')).toBe('none')
  })

  test('does not submit the form by its button', () => {
    const handleSubmit = jest.fn((event: SubmitEvent) => event.preventDefault())

    render(
      <form onSubmit={handleSubmit}>
        <PasswordInput label="Password" />
      </form>,
    )

    fireEvent.click(getToggle())

    expect(handleSubmit).not.toHaveBeenCalled()
  })

  test('disables its button with the field', () => {
    render(<PasswordInput label="Password" disabled />)

    expect(getToggle().disabled).toBe(true)
  })

  test('has no accessibility violations', async () => {
    const { container } = render(
      <PasswordInput label="Password" required error="Enter a password" />,
    )

    const violations = await findViolations(container)

    expect(violations).toEqual([])
  })
})
