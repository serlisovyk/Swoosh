import { PHONE_SEPARATORS } from '@ui/constants'

export function removePhoneSeparators(phone: string): string {
  return phone.replace(PHONE_SEPARATORS, '')
}

export function cleanPhoneInput(input: HTMLInputElement) {
  const { value, selectionStart } = input

  const phone = removePhoneSeparators(value)

  if (phone === value) return

  const textBeforeCaret = value.slice(0, selectionStart ?? value.length)
  const caret = removePhoneSeparators(textBeforeCaret).length

  input.value = phone
  input.setSelectionRange(caret, caret)
}
