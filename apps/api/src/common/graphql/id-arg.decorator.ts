import { ParseUUIDPipe } from '@nestjs/common'
import { Args, ID } from '@nestjs/graphql'

export function IdArg(): ParameterDecorator {
  return Args(
    'id',
    { type: () => ID, description: 'The UUID of the record' },
    ParseUUIDPipe,
  )
}
