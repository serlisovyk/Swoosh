import { registerEnumType } from '@nestjs/graphql'
import { CSV_SEPARATOR } from '@/shared/constants'

registerEnumType(CSV_SEPARATOR, {
  name: 'CsvSeparator',
  description:
    'What stands between the values of a CSV file, as the program that opens it expects',
  valuesMap: {
    COMMA: { description: 'A comma, and a point in fractions: 129.90' },
    SEMICOLON: {
      description: 'A semicolon, and a comma in fractions: 129,90',
    },
  },
})
