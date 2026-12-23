import { Field, InputType, Int } from '@nestjs/graphql'
import { IsIn, IsInt, Max, Min } from 'class-validator'
import { IMAGE_MAX_BYTES } from '@swoosh/shared'
import { IMAGE_TYPE } from './uploads.constants'

@InputType()
export class UploadInput {
  @Field()
  @IsIn(Object.values(IMAGE_TYPE))
  contentType!: string

  @Field(() => Int)
  @IsInt()
  @Min(1)
  @Max(IMAGE_MAX_BYTES)
  size!: number
}
