import type { FieldValues } from 'react-hook-form'
import { FIELD_TYPE } from '../../constants'
import type { FieldSchema, FormItem } from '../../types'

export function listFields<Values extends FieldValues>(
  items: FormItem<Values>[],
) {
  const fields: FieldSchema<Values>[] = []

  for (const item of items) {
    if (item.type === FIELD_TYPE.CONTENT || item.type === FIELD_TYPE.SUBMIT)
      continue

    if (item.type === FIELD_TYPE.GROUP) {
      fields.push(...listFields(item.fields))
      continue
    }

    fields.push(item)

    if (item.type !== FIELD_TYPE.RADIO) continue

    for (const { field } of item.options) {
      if (field) fields.push(field)
    }
  }

  return fields
}

export function hasSubmitItem<Values extends FieldValues>(
  items: FormItem<Values>[],
): boolean {
  return items.some((item) => {
    if (item.type === FIELD_TYPE.GROUP) return hasSubmitItem(item.fields)

    return item.type === FIELD_TYPE.SUBMIT
  })
}
