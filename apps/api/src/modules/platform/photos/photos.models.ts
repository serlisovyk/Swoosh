import { Field, ID, Int, ObjectType } from '@nestjs/graphql'
import { PHOTO_STATE, type PhotoState } from './photos.enums'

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
