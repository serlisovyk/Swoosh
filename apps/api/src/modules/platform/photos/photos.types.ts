import type { PhotoState } from './photos.enums'

export type ExchangedPhoto<Listed> = Omit<Listed, 'fileId'> & ListedPhoto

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
