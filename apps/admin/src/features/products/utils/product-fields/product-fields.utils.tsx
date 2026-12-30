import { FIELD_TYPE } from '@swoosh/forms'
import type {
  ProductClassNames,
  ProductField,
  ProductFieldsParts,
} from '../../types'
import { createColorFields } from './color-fields.utils'
import { createDetailFields } from './detail-fields.utils'
import { createFieldGroup } from './field-group.utils'
import { createMainFields } from './main-fields.utils'
import { createPriceFields } from './price-fields.utils'

export function createProductFields(
  parts: ProductFieldsParts,
  classNames: ProductClassNames,
): ProductField[] {
  const { product, panel, photos } = parts

  const sections = [
    {
      key: 'product',
      label: 'Product',
      fields: createMainFields(parts, classNames),
    },
    { key: 'price', label: 'Price', fields: createPriceFields(classNames) },
    {
      key: 'colors',
      label: 'Colors and sizes',
      fields: createColorFields(product, classNames),
    },
    {
      key: 'details',
      label: 'Details',
      fields: createDetailFields(classNames),
    },
  ]

  return [
    {
      type: FIELD_TYPE.GROUP,
      key: 'main',
      className: classNames.main,
      fields: [
        ...sections.map(({ key, label, fields }) => ({
          type: FIELD_TYPE.GROUP,
          key,
          'aria-label': label,
          className: classNames.section,
          fields,
        })),
        { type: FIELD_TYPE.CONTENT, key: 'photos', content: photos },
      ],
    },
    {
      type: FIELD_TYPE.GROUP,
      key: 'panel',
      'aria-label': 'State',
      className: classNames.panel,
      fields: [
        createFieldGroup('actions', classNames.actions, [
          { type: FIELD_TYPE.CONTENT, key: 'state', content: panel.state },
          { type: FIELD_TYPE.SUBMIT, key: 'submit' },
          {
            type: FIELD_TYPE.CONTENT,
            key: 'after-submit',
            content: panel.afterSubmit,
          },
        ]),
        createFieldGroup('notes', classNames.notes, [
          { type: FIELD_TYPE.CONTENT, key: 'notes', content: panel.notes },
        ]),
      ],
    },
  ]
}
