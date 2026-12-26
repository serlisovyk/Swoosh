import { afterEach, describe, expect, test } from '@jest/globals'
import { cleanup, render, screen } from '@testing-library/react'
import { AddressFields } from './address-fields'

function getInput(label: string) {
  return screen.getByLabelText<HTMLInputElement>(label)
}

describe('AddressFields', () => {
  afterEach(cleanup)

  test('shows the values it takes, an empty field for a missing one', () => {
    render(
      <AddressFields
        values={{ city: 'Springfield', street: null }}
        messages={{}}
      />,
    )

    expect(getInput('City').value).toBe('Springfield')
    expect(getInput('Street').value).toBe('')
    expect(getInput('Company').required).toBe(false)
  })

  test('tells the browser what to fill in', () => {
    render(<AddressFields values={{}} messages={{}} />)

    const filled = screen
      .getAllByRole<HTMLInputElement>('textbox')
      .map((input) => [input.name, input.autocomplete])

    expect(filled).toEqual([
      ['company', 'organization'],
      ['region', 'address-level1'],
      ['city', 'address-level2'],
      ['street', 'address-line1'],
      ['postalCode', 'postal-code'],
      ['house', 'address-line2'],
    ])
  })

  test('puts a message under its field', () => {
    render(<AddressFields values={{}} messages={{ house: 'Too long.' }} />)

    const input = getInput('House, apartment')

    expect(input.getAttribute('aria-invalid')).toBe('true')
    expect(screen.getByText('Too long.')).toBeDefined()
  })
})
