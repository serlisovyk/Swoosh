import { useState } from 'react'
import { describe, expect, jest, test } from '@jest/globals'
import { fireEvent, render, screen } from '@testing-library/react'
import { findViolations } from '@ui/tests/utils/accessibility'
import type { RangeValue } from '@ui/types'
import { RangeSlider } from './range-slider'

const PRICE = {
  label: 'Price',
  min: 10,
  max: 200,
  formatValue: (value: number) => `$${value}`,
}

function getHandle(side: 'lower' | 'upper') {
  return screen.getByRole<HTMLInputElement>('slider', {
    name: `Price: ${side} handle`,
  })
}

function getField(side: 'from' | 'to') {
  return screen.getByRole<HTMLInputElement>('textbox', {
    name: `Price ${side}`,
  })
}

function drag(side: 'lower' | 'upper', value: number) {
  fireEvent.input(getHandle(side), { target: { value: String(value) } })
}

function release(side: 'lower' | 'upper') {
  fireEvent(getHandle(side), new Event('change', { bubbles: true }))
}

function type(side: 'from' | 'to', text: string) {
  fireEvent.focus(getField(side))
  fireEvent.change(getField(side), { target: { value: text } })
}

function getShown() {
  return [getField('from').value, getField('to').value]
}

function renderWithEvents(value?: RangeValue) {
  const onValueCommit = jest.fn<(value: RangeValue) => void>()

  render(<RangeSlider {...PRICE} value={value} onValueCommit={onValueCommit} />)

  return { onValueCommit }
}

describe('RangeSlider', () => {
  test('starts with the whole range, named and formatted', () => {
    render(<RangeSlider {...PRICE} />)

    expect(getShown()).toEqual(['$10', '$200'])
    expect(getHandle('lower').getAttribute('aria-valuetext')).toBe('$10')
    expect(getHandle('upper').getAttribute('aria-valuetext')).toBe('$200')
    expect(screen.getByRole('group', { name: 'Price:' })).toBeDefined()
  })

  test('shows a moving handle, and reports the range on release', () => {
    const { onValueCommit } = renderWithEvents()

    drag('lower', 40)
    drag('lower', 50)

    expect(getShown()).toEqual(['$50', '$200'])
    expect(onValueCommit).not.toHaveBeenCalled()

    release('lower')

    expect(onValueCommit.mock.calls).toEqual([[{ from: 50, to: 200 }]])
  })

  test('stops a handle at the other one', () => {
    const { onValueCommit } = renderWithEvents({ from: 50, to: 80 })

    drag('lower', 120)
    release('lower')
    drag('upper', 20)
    release('upper')

    expect(getShown()).toEqual(['$80', '$80'])
    expect(getHandle('lower').value).toBe('80')
    expect(getHandle('upper').value).toBe('80')
    expect(onValueCommit.mock.calls).toEqual([[{ from: 80, to: 80 }]])
  })

  test('shows digits only while a field has the focus', () => {
    render(<RangeSlider {...PRICE} />)

    fireEvent.focus(getField('from'))

    expect(getField('from').value).toBe('10')

    fireEvent.blur(getField('from'))

    expect(getField('from').value).toBe('$10')
  })

  test('keeps a handle moved while an untouched field has the focus', () => {
    render(<RangeSlider {...PRICE} />)

    fireEvent.focus(getField('from'))
    drag('lower', 40)

    expect(getField('from').value).toBe('40')

    fireEvent.blur(getField('from'))

    expect(getShown()).toEqual(['$40', '$200'])
  })

  test('corrects nothing while a number is typed', () => {
    const { onValueCommit } = renderWithEvents()

    type('to', '5a')

    expect(getField('to').value).toBe('5')
    expect(getHandle('upper').value).toBe('200')
    expect(onValueCommit).not.toHaveBeenCalled()
  })

  test.each([
    ['from', '40', ['$40', '$80']],
    ['from', '3', ['$10', '$80']],
    ['from', '150', ['$80', '$80']],
    ['to', '999', ['$50', '$200']],
    ['to', '20', ['$50', '$50']],
    ['to', '', ['$50', '$80']],
  ] as const)('turns %p typed as %p into %p', (side, text, shown) => {
    render(<RangeSlider {...PRICE} value={{ from: 50, to: 80 }} />)

    type(side, text)
    fireEvent.blur(getField(side))

    expect(getShown()).toEqual(shown)
  })

  test('takes a typed number on Enter and reports it once', () => {
    const { onValueCommit } = renderWithEvents()

    type('from', '999')
    fireEvent.keyDown(getField('from'), { key: 'Enter' })

    expect(getField('from').value).toBe('200')

    fireEvent.blur(getField('from'))

    expect(getShown()).toEqual(['$200', '$200'])
    expect(getHandle('lower').value).toBe('200')
    expect(onValueCommit.mock.calls).toEqual([[{ from: 200, to: 200 }]])
  })

  test('reports nothing when a field is left as it was', () => {
    const { onValueCommit } = renderWithEvents()

    fireEvent.focus(getField('from'))
    fireEvent.blur(getField('from'))

    expect(onValueCommit).not.toHaveBeenCalled()
  })

  test('follows new limits after a field is left as it was', () => {
    const { rerender } = render(<RangeSlider {...PRICE} />)

    type('to', '200')
    fireEvent.blur(getField('to'))
    rerender(<RangeSlider {...PRICE} max={300} />)

    expect(getShown()).toEqual(['$10', '$300'])
  })

  test('keeps its moves until the value from outside changes', () => {
    const { rerender } = render(<RangeSlider {...PRICE} />)

    drag('lower', 40)
    rerender(<RangeSlider {...PRICE} />)

    expect(getShown()).toEqual(['$40', '$200'])

    rerender(<RangeSlider {...PRICE} value={{ from: 60, to: 90 }} />)

    expect(getShown()).toEqual(['$60', '$90'])

    rerender(<RangeSlider {...PRICE} />)

    expect(getShown()).toEqual(['$10', '$200'])
  })

  test('keeps the choice that its parent gives back', () => {
    const handleValueCommit = jest.fn<(value: RangeValue) => void>()

    function Filter() {
      const [price, setPrice] = useState({ from: 10, to: 200 })

      function handlePriceCommit(next: RangeValue) {
        setPrice(next)
        handleValueCommit(next)
      }

      return (
        <RangeSlider
          {...PRICE}
          value={price}
          onValueCommit={handlePriceCommit}
        />
      )
    }

    render(<Filter />)

    drag('lower', 40)
    release('lower')

    expect(getShown()).toEqual(['$40', '$200'])
    expect(handleValueCommit.mock.calls).toEqual([[{ from: 40, to: 200 }]])
  })

  test('pulls a value from outside into the limits', () => {
    render(<RangeSlider {...PRICE} value={{ from: 500, to: 1 }} />)

    expect(getShown()).toEqual(['$10', '$10'])
  })

  test.each([
    [{ from: 10, to: 10 }, false, false],
    [{ from: 100, to: 100 }, false, true],
    [{ from: 200, to: 200 }, true, false],
    [{ from: 50, to: 150 }, false, false],
  ])('leaves a handle of %p to pull', (range, isLowerOnTop, isUpperHalf) => {
    render(<RangeSlider {...PRICE} value={range} />)

    const lower = getHandle('lower').className
    const upper = getHandle('upper').className

    expect(lower.includes('onTop')).toBe(isLowerOnTop)
    expect(upper.includes('rightHalf')).toBe(isUpperHalf)
  })

  test('stands still when its limits are equal', () => {
    render(<RangeSlider {...PRICE} min={50} max={50} />)

    type('to', '70')
    fireEvent.blur(getField('to'))

    expect(getShown()).toEqual(['$50', '$50'])
  })

  test('has no accessibility violations', async () => {
    const { container } = render(<RangeSlider {...PRICE} />)

    const violations = await findViolations(container)

    expect(violations).toEqual([])
  })
})
