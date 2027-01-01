import {
  DESCRIPTION_MAX_LENGTH,
  FIELD_ERROR_CODE,
  RELEASE_YEAR_MAX,
  RELEASE_YEAR_MIN,
} from '@swoosh/shared'
import { toCents, toSumInCents } from '@/shared/utils'
import { checkName } from '@/shared/validation'
import { parseSizes } from '../utils/sizes'
import { RELEASE_YEAR_PATTERN } from '../constants'
import type { NamedColor, PricedValues } from '../types'

export function checkDescription(description: string) {
  if (description.trim().length > DESCRIPTION_MAX_LENGTH) {
    return FIELD_ERROR_CODE.TOO_LONG
  }
}

export function checkPrice(price: string) {
  const cents = toSumInCents(price)

  if (cents === undefined || cents < 1) {
    return FIELD_ERROR_CODE.INVALID
  }
}

export function checkOldPrice(oldPrice: string, { price }: PricedValues) {
  if (!oldPrice.trim()) return

  const code = checkPrice(oldPrice)

  if (code) return code

  const cents = toCents(price)

  const oldCents = toCents(oldPrice) ?? 0

  const isNotHigher = cents !== undefined && oldCents <= cents

  if (isNotHigher) {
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
  colors: NamedColor[],
  index: number,
) {
  const typed = name.trim().toLowerCase()

  const isRepeated = colors
    .slice(0, index)
    .some((color) => color.name.trim().toLowerCase() === typed)

  if (isRepeated) return FIELD_ERROR_CODE.TAKEN

  return checkName(name)
}
