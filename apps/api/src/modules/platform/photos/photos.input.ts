import { Field, ID, InputType } from '@nestjs/graphql'
import { Transform } from 'class-transformer'
import { IsNotEmpty, IsUUID, MaxLength } from 'class-validator'
import { PHOTO_ALT_MAX_LENGTH } from '@swoosh/shared'
import { trimText } from '@/shared/utils'

@InputType()
export class PhotoInput {
  @Field(() => ID)
  @IsUUID()
  fileId!: string

  @Field()
  @Transform(({ value }) => trimText(value))
  @IsNotEmpty()
  @MaxLength(PHOTO_ALT_MAX_LENGTH)
  alt!: string
}

export class PhotoSizesJobData {
  @IsUUID()
  photoId!: string
}
