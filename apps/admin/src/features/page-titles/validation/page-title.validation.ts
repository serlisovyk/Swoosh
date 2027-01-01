import {
  FIELD_ERROR_CODE,
  PAGE_DESCRIPTION_MAX_LENGTH,
  PAGE_TITLE_MAX_LENGTH,
} from '@swoosh/shared'
import { LINE_BREAK_PATTERN } from '../constants'

function checkLine(value: string, maxLength: number) {
  const text = value.trim()

  if (text.length > maxLength) return FIELD_ERROR_CODE.TOO_LONG

  if (LINE_BREAK_PATTERN.test(text)) return FIELD_ERROR_CODE.INVALID
}

export function checkPageTitle(title: string) {
  return checkLine(title, PAGE_TITLE_MAX_LENGTH)
}

export function checkPageDescription(description: string) {
  return checkLine(description, PAGE_DESCRIPTION_MAX_LENGTH)
}
