import { Field, ID, InputType } from '@nestjs/graphql'
import { IsUUID } from 'class-validator'
import { PHOTO_ALT_MAX_LENGTH } from '@swoosh/shared'
import { TextField } from '@/common/validation'

@InputType()
export class PhotoInput {
  @Field(() => ID)
  @IsUUID()
  fileId!: string

  @TextField(PHOTO_ALT_MAX_LENGTH)
  alt!: string
}

export class PhotoSizesJobData {
  @IsUUID()
  photoId!: string
}
