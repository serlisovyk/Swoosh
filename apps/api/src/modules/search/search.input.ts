import { ArgsType } from '@nestjs/graphql'
import { MinLength } from 'class-validator'
import { SEARCH_TEXT_MAX_LENGTH, SEARCH_TEXT_MIN_LENGTH } from '@swoosh/shared'
import { TextField } from '@/common/validation'

@ArgsType()
export class SearchArgs {
  @TextField(SEARCH_TEXT_MAX_LENGTH, {
    description: 'What to look for, from 2 to 100 characters',
  })
  @MinLength(SEARCH_TEXT_MIN_LENGTH)
  text!: string
}
