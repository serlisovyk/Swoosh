import { PhotoState } from '@/shared/graphql/generated'
import { NAMELESS_AUTHOR } from '../../constants'
import type {
  GuestReview,
  PhotoCopy,
  ReviewCardData,
  StaffReview,
} from '../../types'

export function toStaffCard({
  authorName,
  authorEmail,
  text,
  photos,
  ...review
}: StaffReview): ReviewCardData {
  const content = {
    authorName: authorName ?? NAMELESS_AUTHOR,
    authorEmail,
    text,
  }

  const cardPhotos = photos.map(({ fileId, state, sizes }) => ({
    id: fileId,
    state,
    sizes,
  }))

  return { ...review, content, photos: cardPhotos }
}

export function toGuestCard({
  published,
  ...review
}: GuestReview): ReviewCardData {
  const card = { ...review, version: undefined }

  if (!published) return { ...card, content: undefined, photos: [] }

  const { text, authorName, photos } = published

  const content = {
    authorName: authorName ?? NAMELESS_AUTHOR,
    authorEmail: undefined,
    text,
  }
  const cardPhotos = photos.map(({ sizes }) => ({
    id: toPhotoId(sizes),
    state: PhotoState.READY,
    sizes,
  }))

  return { ...card, content, photos: cardPhotos }
}

function toPhotoId(sizes: PhotoCopy[]): string {
  const [address = ''] = sizes[0]?.url.split('?') ?? []

  return address
}
