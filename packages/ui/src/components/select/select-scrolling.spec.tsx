import { beforeEach, describe, expect, test } from '@jest/globals'
import { fireEvent, render, screen } from '@testing-library/react'
import { installPopoverStubs } from '@ui/tests/utils/popover'
import { installScrollStubs } from '@ui/tests/utils/scroll'
import { Select } from '.'

const COLORS = [
  { value: 'black', label: 'Black' },
  { value: 'blue', label: 'Blue' },
  { value: 'white', label: 'White' },
]

function press(key: string) {
  fireEvent.keyDown(screen.getByRole('combobox'), { key })
}

function layOutList(visible: number, height: number) {
  const list = screen.getByRole('listbox')

  Object.defineProperty(list, 'clientHeight', { value: visible })

  screen.getAllByRole('option').forEach((option, index) => {
    Object.defineProperties(option, {
      offsetTop: { value: index * height },
      offsetHeight: { value: height },
    })
  })

  return list
}

beforeEach(installPopoverStubs)

describe('Select in a short list', () => {
  test('scrolls its list, and only its list, to the active option', () => {
    const scrollIntoView = installScrollStubs()
    render(<Select label="Color" options={COLORS} />)
    const list = layOutList(80, 40)

    press('ArrowDown')
    press('End')

    expect(list.scrollTop).toBe(40)

    press('ArrowUp')

    expect(list.scrollTop).toBe(40)

    press('Home')

    expect(list.scrollTop).toBe(0)
    expect(scrollIntoView).not.toHaveBeenCalled()
  })
})
