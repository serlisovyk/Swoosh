import type { LinkImage, LinkPhoto } from '../../types'

export function toLinkImage(
  photo: LinkPhoto | null | undefined,
): LinkImage | undefined {
  const largest = photo?.sizes.at(-1)

  if (!photo || !largest) return

  return { url: largest.url, width: largest.width, alt: photo.alt }
}
