import { ADDRESS_MAX_LENGTH } from '@swoosh/shared'
import { TextField, type TextFieldOptions } from '@/common/validation'

export function AddressField(options?: TextFieldOptions): PropertyDecorator {
  return TextField(ADDRESS_MAX_LENGTH, options)
}
