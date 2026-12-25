import { Field, ID, InputType } from '@nestjs/graphql'
import { IsUUID } from 'class-validator'
import { PHOTO_ALT_MAX_LENGTH } from '@swoosh/shared'
import { TextField } from '@/common/validation'

@InputType()
export class PhotoInput {
  @Field(() => ID, {
    description: 'The UUID of an uploaded file whose upload was finished',
  })
  @IsUUID()
  fileId!: string

  @TextField(PHOTO_ALT_MAX_LENGTH, {
    description: 'The text that stands for the picture, up to 200 characters',
  })
  alt!: string
}

export class PhotoSizesJobData {
  @IsUUID()
  photoId!: string
}
