import { get, type FieldValues } from 'react-hook-form'
import { FIELD_TYPE } from '../../constants'
import type {
  FieldSchema,
  FormItem,
  ListFieldSchema,
  ListItem,
} from '../../types'

export function listFields<Values extends FieldValues>(
  items: FormItem<Values>[],
  values?: Values,
) {
  const fields: FieldSchema<Values>[] = []

  for (const item of items) {
    if (item.type === FIELD_TYPE.CONTENT || item.type === FIELD_TYPE.SUBMIT)
      continue

    if (item.type === FIELD_TYPE.GROUP) {
      fields.push(...listFields(item.fields, values))
      continue
    }

    if (item.type === FIELD_TYPE.LIST) {
      if (values) fields.push(...listItemFields(item, values))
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

function listItemFields<Values extends FieldValues>(
  list: ListFieldSchema<Values>,
  values: Values,
) {
  const items: ListItem<Values>[] = get(values, list.name, [])

  return items.flatMap((item, index) =>
    list.createFields({ index, item, items }),
  )
}

export function getItemKey<Values extends FieldValues>(item: FormItem<Values>) {
  if ('key' in item) return item.key

  return item.name
}

export function hasSubmitItem<Values extends FieldValues>(
  items: FormItem<Values>[],
): boolean {
  return items.some((item) => {
    if (item.type === FIELD_TYPE.GROUP) return hasSubmitItem(item.fields)

    return item.type === FIELD_TYPE.SUBMIT
  })
}
