import { FIELD_TYPE } from '@swoosh/forms'
import type { ProductField } from '../../types'

export function createFieldGroup(
  key: string,
  className: string | undefined,
  fields: ProductField[],
): ProductField {
  return { type: FIELD_TYPE.GROUP, key, className, fields }
}
