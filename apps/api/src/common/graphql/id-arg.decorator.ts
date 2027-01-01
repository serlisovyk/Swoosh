import { ParseUUIDPipe } from '@nestjs/common'
import { Args, ID } from '@nestjs/graphql'

export function IdArg(
  name = 'id',
  description = 'The UUID of the record',
): ParameterDecorator {
  return Args(name, { type: () => ID, description }, ParseUUIDPipe)
}
