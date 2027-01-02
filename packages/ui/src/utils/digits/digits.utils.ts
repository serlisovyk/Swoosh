import { NOT_DIGIT_PATTERN } from '@ui/constants'

export function keepDigits(text: string) {
  return text.replace(NOT_DIGIT_PATTERN, '')
}
