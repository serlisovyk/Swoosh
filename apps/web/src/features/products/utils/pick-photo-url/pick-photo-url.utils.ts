import type { PhotoCopy } from '../../types'

export function pickPhotoUrl(
  copies: PhotoCopy[],
  width: number,
): string | undefined {
  const copy = copies.find((size) => size.width >= width) ?? copies.at(-1)

  return copy?.url
}
