import { useRef } from 'react'
import type {
  FieldPath,
  FieldValues,
  UseFormGetValues,
  UseFormSetValue,
} from 'react-hook-form'
import { isTextValue, listFields } from '../utils'
import type { FieldSchema, FormItem } from '../types'

export function useFollowedValues<Values extends FieldValues>(
  fields: FormItem<Values>[],
  getValues: UseFormGetValues<Values>,
  setValue: UseFormSetValue<Values>,
) {
  const editedNamesRef = useRef(new Set<FieldPath<Values>>())

  function follow(field: FieldSchema<Values>, name: FieldPath<Values>) {
    if (!('follows' in field) || field.follows?.name !== name) return

    if (editedNamesRef.current.has(field.name)) return

    const value = field.follows.toValue(getValues(name))

    if (isTextValue<Values, typeof field.name>(value)) {
      setValue(field.name, value)
    }
  }

  return function passOnEdit(name: FieldPath<Values>) {
    editedNamesRef.current.add(name)

    for (const field of listFields(fields)) follow(field, name)
  }
}
