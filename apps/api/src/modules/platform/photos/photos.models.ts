import { Field, ID, Int, ObjectType } from '@nestjs/graphql'
import { PHOTO_STATE, type PhotoState } from './photos.enums'

@ObjectType()
export class PhotoSize {
  @Field({
    description:
      'The address of the copy; for a photo of a review a signed link, valid for one hour',
  })
  url!: string

  @Field(() => Int, { description: 'The width of the copy in pixels' })
  width!: number

  @Field(() => Int, { description: 'The height of the copy in pixels' })
  height!: number
}

@ObjectType({ isAbstract: true })
export class Photo {
  @Field(() => ID, { description: 'The UUID of the uploaded file' })
  fileId!: string

  @Field({ description: 'The text that stands for the picture' })
  alt!: string

  @Field(() => PHOTO_STATE, { description: 'Whether the copies are made' })
  state!: PhotoState

  @Field(() => [PhotoSize], {
    description:
      'WebP copies up to 360, 768 and 1920 pixels wide, never enlarged; a photo without copies yet has none',
  })
  sizes!: PhotoSize[]
}
