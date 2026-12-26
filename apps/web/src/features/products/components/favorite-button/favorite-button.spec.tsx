import { afterEach, describe, expect, test } from '@jest/globals'
import { fireEvent, render, screen } from '@testing-library/react'
import { FIRST_PRODUCT_ID } from '@/tests/constants'
import { createSessionWrapper } from '@/tests/utils'
import { FavoriteButton } from './favorite-button'

describe('FavoriteButton', () => {
  afterEach(() => localStorage.clear())

  test('is named by the product and tells whether it is on', () => {
    render(
      <FavoriteButton productId={FIRST_PRODUCT_ID} productName="Runner" />,
      { wrapper: createSessionWrapper() },
    )

    const button = screen.getByRole('button', {
      name: 'Add Runner to favorites',
    })

    expect(button.getAttribute('aria-pressed')).toBe('false')

    fireEvent.click(button)

    expect(button.getAttribute('aria-pressed')).toBe('true')
    expect(button.querySelector('svg')?.getAttribute('fill')).toBe(
      'currentColor',
    )
  })
})
