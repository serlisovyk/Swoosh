import { afterEach, beforeAll, describe, expect, test } from '@jest/globals'
import { cleanup, fireEvent, render, screen } from '@testing-library/react'
import { EMPTY_CART, RUNNER_PRODUCT } from '@/tests/constants'
import {
  createApiClient,
  createApiWrapper,
  installDialogStubs,
} from '@/tests/utils'
import type { Product } from '../../types'
import { ProductChoice } from './product-choice'

const { colors } = RUNNER_PRODUCT

function renderChoice(shownColors: Product['colors'] = colors) {
  const api = createApiClient()
  api.answer.mockReturnValue({ data: { cart: EMPTY_CART } })

  render(<ProductChoice colors={shownColors} />, {
    wrapper: createApiWrapper(api.client),
  })

  return api
}

function addToCart() {
  fireEvent.click(screen.getByRole('button', { name: 'Add to cart' }))
}

function getRadio(name: string) {
  return screen.getByRole<HTMLInputElement>('radio', { name })
}

function sellOut(color: Product['colors'][number]) {
  const sizes = color.sizes.map((size) => ({ ...size, stock: 0 }))

  return { ...color, sizes }
}

describe('ProductChoice', () => {
  beforeAll(installDialogStubs)

  afterEach(cleanup)

  test('has the first color chosen and no size', () => {
    renderChoice()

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

    renderChoice(blackSoldOut)

    expect(getRadio('White').checked).toBe(true)
  })

  test('does not let choose a sold out size', () => {
    renderChoice()

    const soldOut = getRadio('42, sold out')

    soldOut.click()
    soldOut.focus()

    expect(soldOut.disabled).toBe(true)
    expect(soldOut.checked).toBe(false)
    expect(document.activeElement).not.toBe(soldOut)
  })

  test('keeps the size that the new color has in stock', () => {
    renderChoice()

    fireEvent.click(getRadio('43'))
    fireEvent.click(getRadio('White'))

    expect(getRadio('43').checked).toBe(true)
  })

  test('drops the size that the new color has sold out, for good', () => {
    renderChoice()

    fireEvent.click(getRadio('41'))
    fireEvent.click(getRadio('White'))
    fireEvent.click(getRadio('Black'))

    expect(getRadio('41').checked).toBe(false)
  })

  test('says that everything is sold out instead of the sizes', () => {
    renderChoice(colors.map(sellOut))

    expect(screen.getByText('Sold out')).toBeTruthy()
    expect(screen.queryByRole('group', { name: 'Size (EU):' })).toBeNull()
    expect(screen.queryByRole('button', { name: 'Add to cart' })).toBeNull()
    expect(getRadio('Black').checked).toBe(true)
  })

  test('asks to choose a size until one is chosen', () => {
    const { request } = renderChoice()

    addToCart()

    const sizes = screen.getByRole('group', { name: 'Size (EU):' })
    const message = screen.getByRole('alert')

    expect(message.textContent).toBe('Choose a size')
    expect(sizes.getAttribute('aria-describedby')).toBe(message.id)
    expect(request).toHaveBeenCalledTimes(1)

    fireEvent.click(getRadio('41'))

    expect(screen.queryByRole('alert')).toBeNull()

    fireEvent.click(getRadio('White'))

    expect(getRadio('41, sold out').checked).toBe(false)
    expect(screen.queryByRole('alert')).toBeNull()
  })
})
