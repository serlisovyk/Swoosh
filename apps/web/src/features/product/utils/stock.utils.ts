import type { Product } from '../types'

export function hasStock(colors: Product['colors']) {
  const sizes = colors.flatMap((color) => color.sizes)

  return sizes.some(({ stock }) => stock > 0)
}

export function pickStartColor(colors: Product['colors']) {
  const colorInStock = colors.find((color) => hasStock([color]))

  return colorInStock ?? colors[0]
}
