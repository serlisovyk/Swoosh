import { FIELD_TYPE } from '@swoosh/forms'
import { Heading } from '@swoosh/ui'
import { checkName } from '@/shared/validation'
import { checkReleaseYear } from '../../validation'
import { PRODUCT_MESSAGES } from '../../constants'
import type { ProductClassNames, ProductField } from '../../types'
import { createFieldGroup } from './field-group.utils'

export function createDetailFields(
  classNames: ProductClassNames,
): ProductField[] {
  return [
    {
      type: FIELD_TYPE.CONTENT,
      key: 'details-heading',
      content: <Heading level={2}>Details</Heading>,
    },
    createFieldGroup('origin', classNames.pair, [
      {
        type: FIELD_TYPE.TEXT,
        name: 'material',
        label: 'Material',
        autoComplete: 'off',
        check: checkName,
        messages: PRODUCT_MESSAGES.optionalText,
      },
      {
        type: FIELD_TYPE.TEXT,
        name: 'country',
        label: 'Country',
        autoComplete: 'off',
        check: checkName,
        messages: PRODUCT_MESSAGES.optionalText,
      },
      {
        type: FIELD_TYPE.TEXT,
        name: 'releaseYear',
        label: 'Release year',
        autoComplete: 'off',
        check: checkReleaseYear,
        messages: PRODUCT_MESSAGES.releaseYear,
      },
    ]),
  ]
}
