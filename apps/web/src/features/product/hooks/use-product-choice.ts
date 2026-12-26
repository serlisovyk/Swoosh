import { useState } from 'react'
import { pickStartColor } from '../utils'
import type { Product, ProductColor, ProductSize } from '../types'

export function useProductChoice(colors: Product['colors']) {
  const [colorName, setColorName] = useState<string>()
  const [shoeSize, setShoeSize] = useState<number>()

  const chosenColor = colors.find(({ name }) => name === colorName)
  const color = chosenColor ?? pickStartColor(colors)
  const size = color?.sizes.find((colorSize) => colorSize.size === shoeSize)

  function chooseColor(nextColor: ProductColor) {
    const isSizeKept = nextColor.sizes.some(
      (nextSize) => nextSize.size === shoeSize && nextSize.stock > 0,
    )

    setColorName(nextColor.name)

    if (!isSizeKept) setShoeSize(undefined)
  }

  const chooseSize = (nextSize: ProductSize) => setShoeSize(nextSize.size)

  return { color, size, chooseColor, chooseSize }
}
