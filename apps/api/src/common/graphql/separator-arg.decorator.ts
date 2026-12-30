import { Args } from '@nestjs/graphql'
import { CSV_SEPARATOR } from '@/shared/constants'
import './csv.enums'

export function SeparatorArg(): ParameterDecorator {
  return Args('separator', {
    type: () => CSV_SEPARATOR,
    description: 'What to put between the values of the file',
  })
}
