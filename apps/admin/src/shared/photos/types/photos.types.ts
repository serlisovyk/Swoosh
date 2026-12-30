import type { PhotoState } from '@/shared/graphql/generated'
import type { PHOTO_STATUS } from '../constants'

export type PhotoStatus = (typeof PHOTO_STATUS)[keyof typeof PHOTO_STATUS]

export interface SavedPhotoSize {
  url: string
}

export interface SavedPhoto {
  fileId: string
  alt: string
  state: PhotoState
  sizes: SavedPhotoSize[]
}

export interface DraftPhoto {
  key: string
  fileId: string | undefined
  alt: string
  file: File | undefined
  previewUrl: string | undefined
  failure: string | undefined
  isChecked: boolean
}

export interface ShownPhoto extends DraftPhoto {
  status: PhotoStatus
  url: string | undefined
  problem: string | undefined
}

export interface PhotoSubject {
  owner: string
  name: string
  max: number
}

export interface AddedPhotos {
  photos: DraftPhoto[]
  refusals: string[]
}

export interface PhotoUpload {
  fileId?: string
  failure?: string
}
