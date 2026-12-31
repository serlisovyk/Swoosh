import {
  BREAKING_CHARACTER_PATTERN,
  ESCAPED_CHARACTER_PATTERN,
  IMAGE_PATTERN,
} from '../../constants'
import type { TextPhoto } from '../../types'

export function findTextImages(text: string): TextPhoto[] {
  return [...text.matchAll(IMAGE_PATTERN)].map(
    ([, description = '', fileId = '']) => ({
      fileId,
      alt: description.replace(ESCAPED_CHARACTER_PATTERN, '$1').trim(),
    }),
  )
}

export function findTextPhotos(text: string): TextPhoto[] {
  const images = findTextImages(text)

  return images.filter(
    ({ fileId }, index) =>
      images.findIndex((image) => image.fileId === fileId) === index,
  )
}

export function toImageMarkdown({ fileId, alt }: TextPhoto): string {
  const description = alt.trim().replace(BREAKING_CHARACTER_PATTERN, '\\$&')

  return `![${description}](${fileId})`
}
