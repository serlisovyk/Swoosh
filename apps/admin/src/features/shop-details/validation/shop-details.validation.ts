import {
  FIELD_ERROR_CODE,
  OPENING_HOURS_MAX_LENGTH,
  SHOP_ADDRESS_MAX_LENGTH,
  SHOP_PHONE_MAX_LENGTH,
  SHOP_PHONE_PATTERN,
  UNQUOTED_ASCII_PATTERN,
} from '@swoosh/shared'
import { toSumInCents } from '@/shared/utils'

export function checkShopPhone(phone: string) {
  const text = phone.trim()

  if (text.length > SHOP_PHONE_MAX_LENGTH) return FIELD_ERROR_CODE.TOO_LONG

  if (!SHOP_PHONE_PATTERN.test(text)) return FIELD_ERROR_CODE.INVALID
}

export function checkShopEmail(email: string) {
  const text = email.trim()

  if (text && !UNQUOTED_ASCII_PATTERN.test(text)) {
    return FIELD_ERROR_CODE.INVALID
  }
}

export function checkSum(sum: string) {
  if (toSumInCents(sum) === undefined) return FIELD_ERROR_CODE.INVALID
}

export function checkShopAddress(address: string) {
  if (address.trim().length > SHOP_ADDRESS_MAX_LENGTH) {
    return FIELD_ERROR_CODE.TOO_LONG
  }
}

export function checkOpeningHours(openingHours: string) {
  if (openingHours.trim().length > OPENING_HOURS_MAX_LENGTH) {
    return FIELD_ERROR_CODE.TOO_LONG
  }
}
