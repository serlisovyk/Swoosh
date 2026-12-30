import {
  DESCRIPTION_MAX_LENGTH,
  FIELD_ERROR_CODE,
  PRICE_MAX,
  RELEASE_YEAR_MAX,
  RELEASE_YEAR_MIN,
} from '@swoosh/shared'
import { checkName } from '@/shared/validation'
import { toCents } from '../utils/price'
import { parseSizes } from '../utils/sizes'
import { RELEASE_YEAR_PATTERN } from '../constants'
import type { ColorValues } from '../types'

export function checkDescription(description: string) {
  if (description.trim().length > DESCRIPTION_MAX_LENGTH) {
    return FIELD_ERROR_CODE.TOO_LONG
  }
}

export function checkPrice(price: string) {
  const cents = toCents(price)

  if (cents === undefined || cents < 1 || cents > PRICE_MAX) {
    return FIELD_ERROR_CODE.INVALID
  }
}

export function checkOldPrice(oldPrice: string, { price }: { price: string }) {
  if (!oldPrice.trim()) return

  const code = checkPrice(oldPrice)

  if (code) return code

  const cents = toCents(price)

  if (cents !== undefined && (toCents(oldPrice) ?? 0) <= cents) {
    return FIELD_ERROR_CODE.BELOW_MINIMUM
  }
}

export function checkReleaseYear(releaseYear: string) {
  const text = releaseYear.trim()

  if (!text) return

  const year = Number(text)

  const isYear =
    RELEASE_YEAR_PATTERN.test(text) &&
    year >= RELEASE_YEAR_MIN &&
    year <= RELEASE_YEAR_MAX

  if (!isYear) return FIELD_ERROR_CODE.INVALID
}

export function findLeftOutSizes(text: string, stockedSizes: number[]) {
  const sizes = parseSizes(text).sizes ?? []

  return stockedSizes.filter((size) => !sizes.includes(size))
}

export function checkSizes(text: string, stockedSizes: number[]) {
  const { code } = parseSizes(text)

  if (code) return code

  if (findLeftOutSizes(text, stockedSizes).length > 0) {
    return FIELD_ERROR_CODE.UNAVAILABLE
  }
}

export function checkColorName(
  name: string,
  colors: Pick<ColorValues, 'name'>[],
  index: number,
) {
  const typed = name.trim().toLowerCase()

  const isRepeated = colors
    .slice(0, index)
    .some((color) => color.name.trim().toLowerCase() === typed)

  if (isRepeated) return FIELD_ERROR_CODE.TAKEN

  return checkName(name)
}
