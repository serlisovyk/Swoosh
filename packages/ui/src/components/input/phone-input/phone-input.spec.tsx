import { createRef, type ChangeEvent } from 'react'
import { describe, expect, jest, test } from '@jest/globals'
import { fireEvent, render, screen } from '@testing-library/react'
import { findViolations } from '@ui/tests/utils/accessibility'
import { PhoneInput } from './phone-input'

function getInput() {
  return screen.getByRole<HTMLInputElement>('textbox', { name: 'Phone' })
}

describe('PhoneInput', () => {
  test('is a telephone field that the browser can fill', () => {
    render(<PhoneInput label="Phone" />)

    expect(getInput().type).toBe('tel')
    expect(getInput().autocomplete).toBe('tel')
  })

  test('takes the autocomplete of the caller', () => {
    render(<PhoneInput label="Phone" autoComplete="off" />)

    expect(getInput().autocomplete).toBe('off')
  })

  test('sends a pasted number as digits', () => {
    const ref = createRef<HTMLInputElement>()

    render(
      <form aria-label="Order">
        <PhoneInput ref={ref} label="Phone" name="phone" />
      </form>,
    )

    fireEvent.change(getInput(), { target: { value: '+1 (202) 555-0123' } })

    const data = new FormData(screen.getByRole<HTMLFormElement>('form'))

    expect(data.get('phone')).toBe('12025550123')
    expect(ref.current?.value).toBe('12025550123')
  })

  test('gives the digits to onChange', () => {
    const handleChange = jest.fn((event: ChangeEvent<HTMLInputElement>) => {
      return event.target.value
    })

    render(<PhoneInput label="Phone" onChange={handleChange} />)

    fireEvent.change(getInput(), { target: { value: '+44 20-7946' } })

    expect(handleChange).toHaveLastReturnedWith('44207946')
  })

  test('keeps the caret after the same digit', () => {
    render(<PhoneInput label="Phone" defaultValue="12345" />)

    fireEvent.change(getInput(), {
      target: { value: '123 45', selectionStart: 4, selectionEnd: 4 },
    })

    expect(getInput().value).toBe('12345')
    expect(getInput().selectionStart).toBe(3)
    expect(getInput().selectionEnd).toBe(3)
  })

  test('removes a separator typed twice in a row', () => {
    render(<PhoneInput label="Phone" defaultValue="12345" />)

    fireEvent.change(getInput(), { target: { value: '12345 ' } })
    fireEvent.change(getInput(), { target: { value: '12345 ' } })

    expect(getInput().value).toBe('12345')
  })

  test('cleans its default value, which a reset brings back', () => {
    render(
      <form aria-label="Profile">
        <PhoneInput label="Phone" defaultValue="+1 (202) 555-0000" />
      </form>,
    )

    fireEvent.change(getInput(), { target: { value: '1' } })
    screen.getByRole<HTMLFormElement>('form').reset()

    expect(getInput().value).toBe('12025550000')
  })

  test('has no accessibility violations', async () => {
    const { container } = render(
      <PhoneInput label="Phone" required error="Enter a phone number" />,
    )

    const violations = await findViolations(container)

    expect(violations).toEqual([])
  })
})
