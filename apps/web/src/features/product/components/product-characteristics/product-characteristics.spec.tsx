import { describe, expect, test } from '@jest/globals'
import { render } from '@testing-library/react'
import { RUNNER_PRODUCT } from '@/tests/constants'
import { ProductCharacteristics } from './product-characteristics'

function getRows(container: HTMLElement) {
  return [...container.querySelectorAll('dl > div')].map((row) => [
    row.querySelector('dt')?.textContent,
    row.querySelector('dd')?.textContent,
  ])
}

describe('ProductCharacteristics', () => {
  test('lists what is known about the pair', () => {
    const { container } = render(
      <ProductCharacteristics product={RUNNER_PRODUCT} />,
    )

    expect(getRows(container)).toEqual([
      ['Gender', 'Women'],
      ['Colors', 'Black, White'],
      ['Country', 'Portugal'],
      ['Material', 'Knit'],
      ['Category', 'Sneakers'],
      ['Release year', '2025'],
    ])
  })

  test('leaves out what is not stated', () => {
    const product = {
      ...RUNNER_PRODUCT,
      colors: [],
      country: null,
      material: null,
      releaseYear: null,
    }

    const { container } = render(<ProductCharacteristics product={product} />)

    expect(getRows(container)).toEqual([
      ['Gender', 'Women'],
      ['Category', 'Sneakers'],
    ])
  })
})
