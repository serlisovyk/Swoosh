import { NOT_DIALLED_PATTERN } from '../../constants'

export function toPhoneLink(phone: string) {
  return `tel:${phone.replace(NOT_DIALLED_PATTERN, '')}`
}
