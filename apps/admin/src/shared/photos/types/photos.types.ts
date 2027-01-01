import type { PhotoState } from '@/shared/graphql/generated'
import type { MoveDirection } from '@/shared/types'
import type { usePhotos } from '../hooks'
import type { PHOTO_STATUS } from '../constants'

export type PhotoStatus = (typeof PHOTO_STATUS)[keyof typeof PHOTO_STATUS]

export type PhotoList = ReturnType<typeof usePhotos>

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
  addLabel?: string
}

export interface AddedPhotos {
  photos: DraftPhoto[]
  refusals: string[]
}

export interface PhotoUpload {
  fileId?: string
  failure?: string
}

export interface PhotoBlockProps {
  list: PhotoList | undefined
  unavailableNote?: string
  disabledReasonId: string | undefined
}

export interface PhotoEditorProps {
  list: PhotoList
  disabledReasonId: string | undefined
}

export interface PhotoAddingProps extends PhotoEditorProps {}

export interface PhotoActionsProps {
  photo: ShownPhoto
  place: number
  count: number
  isSortable: boolean
  disabledReasonId: string | undefined
  onMove: (photo: ShownPhoto, direction: MoveDirection) => void
  onMakeMain: (photo: ShownPhoto) => void
  onRemove: (photo: ShownPhoto) => void
}

export interface PhotoLineProps extends PhotoActionsProps {
  name: string
  onRetry: (key: string) => void
  onAltChange: (key: string, alt: string) => void
}

export interface PhotoStatusLineProps {
  photo: ShownPhoto
  name: string
  isDisabled: boolean
  onRetry: (key: string) => void
}
