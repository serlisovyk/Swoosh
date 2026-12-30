import {
  COLOR_SIZES_MAX,
  FIELD_ERROR_CODE,
  SIZE_MAX,
  SIZE_MIN,
} from '@swoosh/shared'
import { SIZE_PATTERN, SIZE_SEPARATOR_PATTERN } from '../../constants'
import type { ParsedSizes, StockSize } from '../../types'

export function parseSizes(text: string): ParsedSizes {
  const parts = text.split(SIZE_SEPARATOR_PATTERN).filter(Boolean)

  if (parts.length === 0) return { code: FIELD_ERROR_CODE.REQUIRED }

  const sizes = parts.map(Number)

  const isEachSize = parts.every((part) => SIZE_PATTERN.test(part))
  const isEachInRange = sizes.every(
    (size) => size >= SIZE_MIN && size <= SIZE_MAX,
  )

  if (!isEachSize || !isEachInRange) return { code: FIELD_ERROR_CODE.INVALID }

  if (new Set(sizes).size < sizes.length) {
    return { code: FIELD_ERROR_CODE.TAKEN }
  }

  if (sizes.length > COLOR_SIZES_MAX) {
    return { code: FIELD_ERROR_CODE.TOO_LONG }
  }

  return { sizes }
}

export function formatSizes(sizes: number[]): string {
  return sizes.join(', ')
}

export function findStockedSizes(
  sizes: Pick<StockSize, 'size' | 'stock'>[],
): number[] {
  return sizes.filter(({ stock }) => stock > 0).map(({ size }) => size)
}

export function formatSizeList(sizes: number[]): string {
  const leading = sizes.slice(0, -1)
  const last = sizes.at(-1)

  if (leading.length === 0) return String(last)

  return `${leading.join(', ')} and ${last}`
}

export function formatStockReason(sizes: number[]): string {
  const verb = sizes.length === 1 ? 'has' : 'have'

  return `${formatSizeList(sizes)} ${verb} pairs in stock and can not be removed`
}
