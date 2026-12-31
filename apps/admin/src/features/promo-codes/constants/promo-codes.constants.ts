import type { StatusTone } from '@/shared/types'
import type { PromoCodeState } from '../types'

export const PROMO_CODES_PAGE_SIZE = 20

export const PROMO_CODE_STATE = {
  OFF: 'OFF',
  EXPIRED: 'EXPIRED',
  USED_UP: 'USED_UP',
  ACTIVE: 'ACTIVE',
} as const

export const STATE_LABELS: Record<PromoCodeState, string> = {
  [PROMO_CODE_STATE.OFF]: 'Off',
  [PROMO_CODE_STATE.EXPIRED]: 'Expired',
  [PROMO_CODE_STATE.USED_UP]: 'Used up',
  [PROMO_CODE_STATE.ACTIVE]: 'Active',
}

export const STATE_TONES: Record<PromoCodeState, StatusTone> = {
  [PROMO_CODE_STATE.OFF]: 'grey',
  [PROMO_CODE_STATE.EXPIRED]: 'red',
  [PROMO_CODE_STATE.USED_UP]: 'orange',
  [PROMO_CODE_STATE.ACTIVE]: 'green',
}
