import { useState } from 'react'
import { describe, expect, jest, test } from '@jest/globals'
import { fireEvent, render, screen } from '@testing-library/react'
import { findViolations } from '@ui/tests/utils/accessibility'
import { QuantityInput } from './quantity-input'

interface CartProps {
  start?: number
  max?: number
  onChoose?: (value: number) => void
}

function getInput() {
  return screen.getByRole<HTMLInputElement>('textbox', { name: 'Quantity' })
}

function getButton(name: 'Decrease quantity' | 'Increase quantity') {
  return screen.getByRole<HTMLButtonElement>('button', { name })
}

function press(name: 'Decrease quantity' | 'Increase quantity') {
  fireEvent.click(getButton(name))
}

function type(text: string) {
  fireEvent.change(getInput(), { target: { value: text } })
}

function Cart({ start = 1, max, onChoose }: CartProps) {
  const [quantity, setQuantity] = useState(start)

  function handleValueChange(next: number) {
    setQuantity(next)
    onChoose?.(next)
  }

  return (
    <QuantityInput
      label="Quantity"
      value={quantity}
      max={max}
      onValueChange={handleValueChange}
    />
  )
}

describe('QuantityInput', () => {
  test('asks a phone for the keyboard of digits', () => {
    render(<Cart />)

    expect(getInput().inputMode).toBe('numeric')
  })

  test('counts by its buttons and reports each step', () => {
    const handleValueChange = jest.fn<(value: number) => void>()

    render(<Cart start={2} onChoose={handleValueChange} />)

    press('Increase quantity')
    press('Increase quantity')
    press('Decrease quantity')

    expect(getInput().value).toBe('3')
    expect(handleValueChange.mock.calls).toEqual([[3], [4], [3]])
  })

  test('does nothing at a limit and keeps the button focusable', () => {
    const handleValueChange = jest.fn<(value: number) => void>()

    render(<Cart max={1} onChoose={handleValueChange} />)

    press('Decrease quantity')
    press('Increase quantity')

    expect(handleValueChange).not.toHaveBeenCalled()
    expect(getButton('Increase quantity').disabled).toBe(false)
    expect(getButton('Increase quantity').getAttribute('aria-disabled')).toBe(
      'true',
    )
    expect(getButton('Decrease quantity').getAttribute('aria-disabled')).toBe(
      'true',
    )
  })

  test('names its group, to tell one row of a cart from another', () => {
    render(<Cart />)

    expect(screen.getByRole('group', { name: 'Quantity' })).toBeDefined()
  })

  test('reports nothing when not even the minimum is left', () => {
    const handleValueChange = jest.fn<(value: number) => void>()

    render(
      <QuantityInput
        label="Quantity"
        value={2}
        max={0}
        onValueChange={handleValueChange}
      />,
    )

    press('Decrease quantity')
    press('Increase quantity')
    type('1')
    fireEvent.blur(getInput())

    expect(handleValueChange).not.toHaveBeenCalled()
    expect(getInput().value).toBe('2')
  })

  test('counts from a number that is typed and not yet left', () => {
    const handleValueChange = jest.fn<(value: number) => void>()

    render(<Cart start={2} onChoose={handleValueChange} />)

    type('7')
    press('Increase quantity')
    fireEvent.blur(getInput())

    expect(getInput().value).toBe('8')
    expect(handleValueChange.mock.calls).toEqual([[8]])
  })

  test('takes no more than six digits', () => {
    render(<Cart />)

    expect(getInput().maxLength).toBe(6)
  })

  test('keeps only digits while typing and reports nothing yet', () => {
    const handleValueChange = jest.fn<(value: number) => void>()

    render(<Cart onChoose={handleValueChange} />)

    type('1a-2.')

    expect(getInput().value).toBe('12')
    expect(handleValueChange).not.toHaveBeenCalled()
  })

  test.each([
    ['', '2', []],
    ['abc', '2', []],
    ['0', '1', [[1]]],
    ['99', '5', [[5]]],
    ['2', '2', []],
  ])('turns the typed %p into %p on blur', (typed, shown, calls) => {
    const handleValueChange = jest.fn<(value: number) => void>()

    render(<Cart start={2} max={5} onChoose={handleValueChange} />)

    type(typed)
    fireEvent.blur(getInput())

    expect(getInput().value).toBe(shown)
    expect(handleValueChange.mock.calls).toEqual(calls)
  })

  test('resolves the typed number on Enter', () => {
    render(<Cart max={5} />)

    type('99')
    fireEvent.keyDown(getInput(), { key: 'Enter' })

    expect(getInput().value).toBe('5')
  })

  test('keeps a number above a lowered maximum until it is changed', () => {
    const handleValueChange = jest.fn<(value: number) => void>()

    const { rerender } = render(
      <QuantityInput
        label="Quantity"
        value={4}
        max={5}
        onValueChange={handleValueChange}
      />,
    )

    rerender(
      <QuantityInput
        label="Quantity"
        value={4}
        max={2}
        onValueChange={handleValueChange}
      />,
    )

    expect(getInput().value).toBe('4')
    expect(handleValueChange).not.toHaveBeenCalled()

    press('Increase quantity')
    press('Decrease quantity')

    expect(handleValueChange.mock.calls).toEqual([[2]])
  })

  test('shows the number of its parent', () => {
    const handleValueChange = jest.fn<(value: number) => void>()

    const { rerender } = render(
      <QuantityInput
        label="Quantity"
        value={2}
        onValueChange={handleValueChange}
      />,
    )

    rerender(
      <QuantityInput
        label="Quantity"
        value={7}
        onValueChange={handleValueChange}
      />,
    )

    expect(getInput().value).toBe('7')
  })

  test('shows the number of a parent that keeps it', () => {
    const handleValueChange = jest.fn<(value: number) => void>()

    render(
      <QuantityInput
        label="Quantity"
        value={2}
        onValueChange={handleValueChange}
      />,
    )

    press('Increase quantity')
    type('7')
    fireEvent.blur(getInput())

    expect(handleValueChange.mock.calls).toEqual([[3], [7]])
    expect(getInput().value).toBe('2')
  })

  test('has no accessibility violations', async () => {
    const { container } = render(<Cart />)

    const violations = await findViolations(container)

    expect(violations).toEqual([])
  })
})
