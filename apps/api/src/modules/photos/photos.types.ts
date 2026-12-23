import { Field, ID, Int, ObjectType, registerEnumType } from '@nestjs/graphql'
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
  alt: string
  position: number
}

export interface PhotoRecords {
  findById(id: string): Promise<SavedPhoto | undefined>
  markReady(id: string, sizes: StoredPhotoSize[]): Promise<boolean>
  markFailed(id: string): Promise<void>
}

@ObjectType()
export class PhotoSize {
  @Field()
  url!: string

  @Field(() => Int)
  width!: number

  @Field(() => Int)
  height!: number
}

@ObjectType({ isAbstract: true })
export class Photo {
  @Field(() => ID)
  fileId!: string

  @Field()
  alt!: string

  @Field(() => PHOTO_STATE)
  state!: PhotoState

  @Field(() => [PhotoSize])
  sizes!: PhotoSize[]
}
