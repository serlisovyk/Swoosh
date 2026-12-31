import { PhotoState } from '@/shared/graphql/generated'
import { FAILED_PICTURE_NOTE, PROCESSING_PICTURE_NOTE } from '../../constants'
import type {
  AddedPhoto,
  ArticlePhotoDetails,
  PictureSource,
} from '../../types'

function toSavedSource(
  { alt, state, sizes }: ArticlePhotoDetails,
  previewUrl: string | undefined,
): PictureSource {
  const url = sizes.at(-1)?.url ?? previewUrl

  if (url) return { alt, url }

  const isFailed = state === PhotoState.FAILED

  return {
    alt,
    note: isFailed ? FAILED_PICTURE_NOTE : PROCESSING_PICTURE_NOTE,
  }
}

export function toPictureSources(
  added: AddedPhoto[],
  saved: ArticlePhotoDetails[],
): Map<string, PictureSource> {
  const sources = new Map<string, PictureSource>(
    added.map(({ fileId, alt, previewUrl }) => [
      fileId,
      { alt, url: previewUrl },
    ]),
  )

  for (const photo of saved) {
    const previewUrl = sources.get(photo.fileId)?.url

    sources.set(photo.fileId, toSavedSource(photo, previewUrl))
  }

  return sources
}
