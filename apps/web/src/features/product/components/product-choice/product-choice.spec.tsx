import { beforeAll, describe, expect, test } from '@jest/globals'
import { fireEvent, render, screen } from '@testing-library/react'
import { RUNNER_PRODUCT } from '@/tests/constants'
import { installDialogStubs } from '@/tests/utils'
import type { Product } from '../../types'
import { ProductChoice } from './product-choice'

const { colors } = RUNNER_PRODUCT

function getRadio(name: string) {
  return screen.getByRole<HTMLInputElement>('radio', { name })
}

function sellOut(color: Product['colors'][number]) {
  const sizes = color.sizes.map((size) => ({ ...size, stock: 0 }))

  return { ...color, sizes }
}

describe('ProductChoice', () => {
  beforeAll(installDialogStubs)

  test('has the first color chosen and no size', () => {
    render(<ProductChoice colors={colors} />)

    const sizes = screen.getByRole('group', { name: 'Size (EU):' })
    const chosen = screen.getAllByRole<HTMLInputElement>('radio', {
      checked: true,
    })

    expect(screen.getByRole('group', { name: 'Colors:' })).toBeTruthy()
    expect(sizes.querySelectorAll('input')).toHaveLength(3)
    expect(chosen).toEqual([getRadio('Black')])
  })

  test('starts with the first color that has a size in stock', () => {
    const blackSoldOut = colors.map((color) =>
      color.name === 'Black' ? sellOut(color) : color,
    )

    render(<ProductChoice colors={blackSoldOut} />)

    expect(getRadio('White').checked).toBe(true)
  })

  test('does not let choose a sold out size', () => {
    render(<ProductChoice colors={colors} />)

    const soldOut = getRadio('42, sold out')

    soldOut.click()
    soldOut.focus()

    expect(soldOut.disabled).toBe(true)
    expect(soldOut.checked).toBe(false)
    expect(document.activeElement).not.toBe(soldOut)
  })

  test('keeps the size that the new color has in stock', () => {
    render(<ProductChoice colors={colors} />)

    fireEvent.click(getRadio('43'))
    fireEvent.click(getRadio('White'))

    expect(getRadio('43').checked).toBe(true)
  })

  test('drops the size that the new color has sold out, for good', () => {
    render(<ProductChoice colors={colors} />)

    fireEvent.click(getRadio('41'))
    fireEvent.click(getRadio('White'))
    fireEvent.click(getRadio('Black'))

    expect(getRadio('41').checked).toBe(false)
  })

  test('says that everything is sold out instead of the sizes', () => {
    render(<ProductChoice colors={colors.map(sellOut)} />)

    expect(screen.getByText('Sold out')).toBeTruthy()
    expect(screen.queryByRole('group', { name: 'Size (EU):' })).toBeNull()
    expect(getRadio('Black').checked).toBe(true)
  })
})
