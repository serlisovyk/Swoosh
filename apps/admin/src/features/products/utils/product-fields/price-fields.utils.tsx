import { FIELD_TYPE } from '@swoosh/forms'
import { SectionTitle } from '../../components/section-title'
import { checkOldPrice, checkPrice } from '../../validation'
import { PRODUCT_MESSAGES } from '../../constants'
import type { ProductClassNames, ProductField } from '../../types'
import { createFieldGroup } from './field-group.utils'

export function createPriceFields(
  classNames: ProductClassNames,
): ProductField[] {
  return [
    {
      type: FIELD_TYPE.CONTENT,
      key: 'price-heading',
      content: <SectionTitle title="Price" />,
    },
    createFieldGroup('prices', classNames.pair, [
      {
        type: FIELD_TYPE.TEXT,
        name: 'price',
        label: 'Price, $',
        autoComplete: 'off',
        required: true,
        check: checkPrice,
        messages: PRODUCT_MESSAGES.price,
      },
      {
        type: FIELD_TYPE.TEXT,
        name: 'oldPrice',
        label: 'Old price, $',
        autoComplete: 'off',
        hint: 'Crossed out on the site. Leave empty without a discount.',
        check: checkOldPrice,
        messages: PRODUCT_MESSAGES.oldPrice,
      },
    ]),
    createFieldGroup('marks', classNames.marks, [
      { type: FIELD_TYPE.CHECKBOX, name: 'isNew', label: 'New' },
      { type: FIELD_TYPE.CHECKBOX, name: 'isHit', label: 'Hit' },
    ]),
  ]
}
