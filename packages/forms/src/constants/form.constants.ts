import { FIELD_TYPE } from './field-type.constants'

export const INVALID_CONTROL_SELECTOR =
  'input[aria-invalid="true"], textarea[aria-invalid="true"], [role="combobox"][aria-invalid="true"], fieldset[aria-invalid="true"] input'

export const FORM_END_ITEM = { type: FIELD_TYPE.SUBMIT, key: 'submit' } as const
