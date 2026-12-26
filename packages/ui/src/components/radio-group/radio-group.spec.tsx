import { describe, expect, jest, test } from '@jest/globals'
import { fireEvent, render, screen } from '@testing-library/react'
import { findViolations } from '@ui/tests/utils/accessibility'
import { RadioGroup } from './radio-group'

const SHOPS = [
  { value: 'central', label: 'Central Street' },
  { value: 'harbor', label: 'Harbor Square' },
]

const DELIVERY = [
  {
    value: 'pickup',
    label: 'Pickup from a shop',
    content: (
      <RadioGroup label="Shop" isLabelHidden name="shop" options={SHOPS} />
    ),
  },
  { value: 'courier', label: 'Courier' },
]

function getRadio(name: string) {
  return screen.getByRole<HTMLInputElement>('radio', { name })
}

function getGroup(name: string) {
  return screen.getByRole<HTMLFieldSetElement>('radiogroup', { name })
}

function renderDelivery() {
  render(
    <form aria-label="Order">
      <RadioGroup
        label="Delivery"
        name="delivery"
        defaultValue="pickup"
        options={DELIVERY}
      />
    </form>,
  )

  return screen.getByRole<HTMLFormElement>('form')
}

describe('RadioGroup', () => {
  test('names the group and each option', () => {
    render(<RadioGroup label="Shop" name="shop" options={SHOPS} />)

    expect(getGroup('Shop')).toBeDefined()
    expect(getRadio('Central Street').checked).toBe(false)
    expect(getRadio('Harbor Square').name).toBe('shop')
  })

  test('puts the chosen value into a form', () => {
    const form = renderDelivery()

    expect(new FormData(form).get('delivery')).toBe('pickup')

    fireEvent.click(getRadio('Courier'))

    expect(new FormData(form).get('delivery')).toBe('courier')
  })

  test('keeps the nested choice while another option is chosen', () => {
    const form = renderDelivery()

    fireEvent.click(getRadio('Harbor Square'))
    fireEvent.click(getRadio('Courier'))

    expect(new FormData(form).get('shop')).toBe('harbor')
  })

  test('puts the nested choice inside its option', () => {
    renderDelivery()

    const option =
      getRadio('Pickup from a shop').closest('label')?.parentElement

    expect(option?.contains(getGroup('Shop'))).toBe(true)
  })

  test('tells what was chosen', () => {
    const handleChange = jest.fn()

    render(
      <RadioGroup
        label="Shop"
        name="shop"
        options={SHOPS}
        onChange={handleChange}
      />,
    )

    fireEvent.click(getRadio('Harbor Square'))

    expect(handleChange).toHaveBeenCalledTimes(1)
  })

  test('gives the input of every option to its ref', () => {
    const inputs: (HTMLInputElement | null)[] = []

    render(
      <RadioGroup
        label="Shop"
        name="shop"
        options={SHOPS}
        ref={(input) => void inputs.push(input)}
      />,
    )

    expect(inputs).toEqual([
      getRadio('Central Street'),
      getRadio('Harbor Square'),
    ])
  })

  test('points to its error', () => {
    render(
      <RadioGroup
        label="Shop"
        name="shop"
        options={SHOPS}
        error="Choose a shop"
      />,
    )
    const message = screen.getByRole('alert')

    expect(message.textContent).toBe('Choose a shop')
    expect(getGroup('Shop').getAttribute('aria-invalid')).toBe('true')
    expect(getGroup('Shop').getAttribute('aria-describedby')).toBe(message.id)
  })

  test('says it is required without blocking the form', () => {
    render(
      <form aria-label="Order">
        <RadioGroup label="Shop" name="shop" options={SHOPS} required />
      </form>,
    )

    expect(getGroup('Shop').getAttribute('aria-required')).toBe('true')
    expect(getRadio('Central Street').required).toBe(false)
    expect(screen.getByRole<HTMLFormElement>('form').checkValidity()).toBe(true)
  })

  test('disables every option', () => {
    render(<RadioGroup label="Shop" name="shop" options={SHOPS} disabled />)

    expect(getRadio('Central Street').matches(':disabled')).toBe(true)
  })

  test('hides its caption only from the eye', () => {
    render(
      <RadioGroup label="Shop" isLabelHidden name="shop" options={SHOPS} />,
    )

    expect(screen.getByText('Shop').classList.contains('hiddenCaption')).toBe(
      true,
    )
    expect(getGroup('Shop')).toBeDefined()
  })

  test.each([undefined, 'Choose a shop'])(
    'has no accessibility violations with the error %p',
    async (error) => {
      const { container } = render(
        <RadioGroup
          label="Delivery"
          name="delivery"
          defaultValue="pickup"
          options={DELIVERY}
          error={error}
          required
        />,
      )

      const violations = await findViolations(container)

      expect(violations).toEqual([])
    },
  )
})
