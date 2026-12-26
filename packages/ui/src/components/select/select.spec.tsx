import { beforeEach, describe, expect, jest, test } from '@jest/globals'
import { createEvent, fireEvent, render, screen } from '@testing-library/react'
import { findViolations } from '@ui/tests/utils/accessibility'
import { installPopoverStubs } from '@ui/tests/utils/popover'
import { installScrollStubs } from '@ui/tests/utils/scroll'
import { Select } from '.'

const COLORS = [
  { value: 'black', label: 'Black' },
  { value: 'blue', label: 'Blue' },
  { value: 'white', label: 'White', addon: <span>(3)</span> },
]

function getCombobox() {
  return screen.getByRole<HTMLButtonElement>('combobox', { name: 'Color' })
}

function getOption(name: string | RegExp) {
  return screen.getByRole('option', { name })
}

function getActiveName() {
  const activeId = getCombobox().getAttribute('aria-activedescendant')

  if (!activeId) return

  return document.getElementById(activeId)?.textContent
}

function isOpen() {
  return getCombobox().getAttribute('aria-expanded') === 'true'
}

function press(key: string, modifiers = {}) {
  return fireEvent.keyDown(getCombobox(), { key, ...modifiers })
}

function type(text: string) {
  for (const key of text) press(key)
}

function pressAt(key: string, timeStamp: number) {
  const event = createEvent.keyDown(getCombobox(), { key })
  Object.defineProperty(event, 'timeStamp', { value: timeStamp })

  fireEvent(getCombobox(), event)
}

function getFormValues() {
  const form = screen.getByRole<HTMLFormElement>('form')

  return new FormData(form).getAll('color')
}

beforeEach(() => {
  installPopoverStubs()
  installScrollStubs()
})

describe('Select', () => {
  test('is named by its label and shows the chosen name', () => {
    render(<Select label="Color" options={COLORS} defaultValue="blue" />)

    expect(getCombobox().textContent).toBe('Blue')
    expect(isOpen()).toBe(false)
    expect(getCombobox().getAttribute('aria-activedescendant')).toBeNull()
  })

  test('shows the placeholder while nothing is chosen', () => {
    render(<Select label="Color" options={COLORS} placeholder="Any" />)

    expect(getCombobox().textContent).toBe('Any')
  })

  test('controls a list named by the label', () => {
    render(<Select label="Color" options={COLORS} />)

    const list = screen.getByRole('listbox', { name: 'Color' })

    expect(getCombobox().getAttribute('aria-controls')).toBe(list.id)
    expect(list.getAttribute('aria-multiselectable')).toBeNull()
  })

  test('opens on a press at the chosen option and closes on another', () => {
    render(<Select label="Color" options={COLORS} defaultValue="blue" />)

    fireEvent.click(getCombobox())

    expect(isOpen()).toBe(true)
    expect(getActiveName()).toBe('Blue')
    expect(getOption('Blue').getAttribute('aria-selected')).toBe('true')
    expect(getOption('Black').getAttribute('aria-selected')).toBe('false')
    expect(document.activeElement).toBe(getCombobox())

    fireEvent.click(getCombobox())

    expect(isOpen()).toBe(false)
  })

  test('chooses the pressed option and closes', () => {
    const handleChange = jest.fn()
    render(
      <Select label="Color" options={COLORS} onValueChange={handleChange} />,
    )
    fireEvent.click(getCombobox())

    fireEvent.click(getOption('Blue'))

    expect(handleChange.mock.calls).toEqual([['blue']])
    expect(getCombobox().textContent).toBe('Blue')
    expect(isOpen()).toBe(false)
  })

  test('does not tell of the value that is chosen already', () => {
    const handleChange = jest.fn()
    render(
      <Select
        label="Color"
        options={COLORS}
        defaultValue="blue"
        onValueChange={handleChange}
      />,
    )
    fireEvent.click(getCombobox())

    fireEvent.click(getOption('Blue'))

    expect(handleChange).not.toHaveBeenCalled()
    expect(isOpen()).toBe(false)
  })

  test('switches several values and stays open', () => {
    const handleChange = jest.fn()
    render(
      <Select
        isMultiple
        label="Color"
        options={COLORS}
        defaultValue={['white']}
        onValueChange={handleChange}
      />,
    )
    fireEvent.click(getCombobox())

    fireEvent.click(getOption('Black'))
    fireEvent.click(getOption(/White/))

    expect(handleChange.mock.calls).toEqual([[['black', 'white']], [['black']]])
    expect(getCombobox().textContent).toBe('Black')
    expect(isOpen()).toBe(true)
    expect(
      screen.getByRole('listbox').getAttribute('aria-multiselectable'),
    ).toBe('true')
  })

  test('shows the addition of one chosen value only', () => {
    const { rerender } = render(
      <Select isMultiple label="Color" options={COLORS} value={['white']} />,
    )

    expect(getCombobox().textContent).toBe('(3)White')

    rerender(
      <Select
        isMultiple
        label="Color"
        options={COLORS}
        value={['white', 'black']}
      />,
    )

    expect(getCombobox().textContent).toBe('Black, White')
  })

  test('shows the value of its parent only', () => {
    const handleChange = jest.fn()
    render(
      <Select
        label="Color"
        options={COLORS}
        value="black"
        onValueChange={handleChange}
      />,
    )
    fireEvent.click(getCombobox())

    fireEvent.click(getOption('Blue'))

    expect(handleChange.mock.calls).toEqual([['blue']])
    expect(getCombobox().textContent).toBe('Black')
  })

  test.each([
    ['Enter', 'Blue'],
    [' ', 'Blue'],
    ['ArrowDown', 'Blue'],
    ['ArrowUp', 'Black'],
    ['Home', 'Black'],
    ['End', '(3)White'],
  ])('opens on %p at %s', (key, name) => {
    render(<Select label="Color" options={COLORS} defaultValue="blue" />)

    const isAllowed = press(key)

    expect(isAllowed).toBe(false)
    expect(isOpen()).toBe(true)
    expect(getActiveName()).toBe(name)
  })

  test('keeps the release of Space from pressing the button', () => {
    render(<Select label="Color" options={COLORS} />)

    const isAllowed = fireEvent.keyUp(getCombobox(), { key: ' ' })

    expect(isAllowed).toBe(false)
  })

  test.each(['Enter', ' '])('chooses with %p and closes', (key) => {
    render(<Select label="Color" options={COLORS} />)
    press('ArrowDown')
    press('ArrowDown')

    press(key)

    expect(getCombobox().textContent).toBe('Blue')
    expect(isOpen()).toBe(false)
  })

  test('switches with Enter and stays open when several', () => {
    render(<Select isMultiple label="Color" options={COLORS} />)
    press('ArrowDown')

    press('Enter')
    press('End')
    press(' ')

    expect(getCombobox().textContent).toBe('Black, White')
    expect(isOpen()).toBe(true)
  })

  test.each([
    ['Tab', {}, true],
    ['ArrowUp', { altKey: true }, false],
  ])('chooses and closes on %s', (key, modifiers, isLeftToBrowser) => {
    render(<Select label="Color" options={COLORS} />)
    press('End')

    const isAllowed = press(key, modifiers)

    expect(isAllowed).toBe(isLeftToBrowser)
    expect(getCombobox().textContent).toBe('(3)White')
    expect(isOpen()).toBe(false)
  })

  test('closes on Tab without a change when several', () => {
    render(<Select isMultiple label="Color" options={COLORS} />)
    press('End')

    press('Tab')

    expect(getCombobox().textContent).toBe('')
    expect(isOpen()).toBe(false)
  })

  test('closes on Esc without a change and leaves the next Esc', () => {
    render(<Select label="Color" options={COLORS} defaultValue="blue" />)
    press('End')

    const isFirstAllowed = press('Escape')
    const isNextAllowed = press('Escape')

    expect(isFirstAllowed).toBe(false)
    expect(isNextAllowed).toBe(true)
    expect(getCombobox().textContent).toBe('Blue')
    expect(isOpen()).toBe(false)
  })

  test('goes to the option that the typed characters start', () => {
    render(<Select label="Color" options={COLORS} />)

    type('wh')

    expect(isOpen()).toBe(true)
    expect(getActiveName()).toBe('(3)White')
  })

  test('starts a new search after a pause', () => {
    render(<Select label="Color" options={COLORS} />)

    pressAt('b', 1000)
    pressAt('w', 2000)

    expect(getActiveName()).toBe('(3)White')
  })

  test.each([
    ['altKey', 'ArrowLeft'],
    ['ctrlKey', 'f'],
    ['metaKey', 'Enter'],
  ])('leaves a key with %s to the browser', (modifier, key) => {
    render(<Select label="Color" options={COLORS} />)

    const isAllowed = press(key, { [modifier]: true })

    expect(isAllowed).toBe(true)
    expect(isOpen()).toBe(false)
  })

  test('puts the chosen value into a form', () => {
    render(
      <form aria-label="Filters">
        <Select label="Color" name="color" options={COLORS} />
      </form>,
    )

    expect(getFormValues()).toEqual([])

    fireEvent.click(getOption('Blue'))

    expect(getFormValues()).toEqual(['blue'])
  })

  test('puts each of several values into a form', () => {
    render(
      <form aria-label="Filters">
        <Select
          isMultiple
          label="Color"
          name="color"
          options={COLORS}
          defaultValue={['white', 'black']}
        />
      </form>,
    )

    expect(getFormValues()).toEqual(['black', 'white'])
  })

  test('says it is required and points to its error', () => {
    render(
      <Select label="Color" options={COLORS} required error="Choose a color" />,
    )

    const message = screen.getByRole('alert')

    expect(getCombobox().getAttribute('aria-required')).toBe('true')
    expect(getCombobox().getAttribute('aria-invalid')).toBe('true')
    expect(getCombobox().getAttribute('aria-describedby')).toBe(message.id)
  })

  test('can not be opened or sent when disabled', () => {
    render(
      <form aria-label="Filters">
        <Select
          label="Color"
          name="color"
          options={COLORS}
          defaultValue="blue"
          disabled
        />
      </form>,
    )

    expect(getCombobox().disabled).toBe(true)
    expect(getFormValues()).toEqual([])
  })

  test.each([
    { error: undefined, isMultiple: false },
    { error: 'Choose a color', isMultiple: true },
  ])('has no accessibility violations: %p', async ({ error, isMultiple }) => {
    const { container } = render(
      <Select
        label="Color"
        options={COLORS}
        error={error}
        {...(isMultiple ? { isMultiple } : {})}
        required
      />,
    )
    press('ArrowDown')

    const violations = await findViolations(container)

    expect(violations).toEqual([])
  })
})
