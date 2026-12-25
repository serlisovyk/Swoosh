import { Field, ID, Int, ObjectType } from '@nestjs/graphql'
import { PHOTO_STATE } from './photos.constants'
import type { PhotoState } from './photos.types'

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
