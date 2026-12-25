import { registerEnumType } from '@nestjs/graphql'
import { PHOTO_STATE } from './photos.constants'

export type PhotoState = (typeof PHOTO_STATE)[keyof typeof PHOTO_STATE]

registerEnumType(PHOTO_STATE, { name: 'PhotoState' })

export interface StoredPhotoSize {
  targetWidth: number
  width: number
  height: number
}

export interface SavedPhoto {
  id: string
  fileId: string
}

export interface ListedPhoto extends SavedPhoto {
  position: number
}

export interface FilePhoto {
  fileId: string
}

export interface StoredPhoto extends SavedPhoto {
  state: PhotoState
}

export interface PhotoRecords {
  findById(id: string): Promise<StoredPhoto | undefined>
  markReady(id: string, sizes: StoredPhotoSize[]): Promise<boolean>
  markFailed(id: string): Promise<void>
}
