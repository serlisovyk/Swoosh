import { Field, InputType, Int } from '@nestjs/graphql'
import { IsInt, Min } from 'class-validator'
import { STAFF_NOTE_MAX_LENGTH } from '@swoosh/shared'
import { TextField } from '@/common/validation'

@InputType({ isAbstract: true })
export class StaffNoteInput {
  @TextField(STAFF_NOTE_MAX_LENGTH, {
    isOptional: true,
    description:
      'The note of the staff, plain text; null removes it, left out keeps it',
  })
  note?: string | null

  @Field(() => Int, {
    description:
      'The version of the note that was read; a note changed since is not replaced',
  })
  @IsInt()
  @Min(1)
  version!: number
}
