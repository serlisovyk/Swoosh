import type {
  GuestPromoCodesQuery,
  PromoCodesQuery,
} from '@/shared/graphql/generated'
import type { PROMO_CODE_STATE } from '../constants'

export type PromoCodeRow = PromoCodesQuery['promoCodes']['items'][number]

export type GuestPromoCodeRow =
  GuestPromoCodesQuery['guestPromoCodes']['items'][number]

export type ShownPromoCode = PromoCodeRow | GuestPromoCodeRow

export type PromoCodeState =
  (typeof PROMO_CODE_STATE)[keyof typeof PROMO_CODE_STATE]

export type PromoCodeLimits = Pick<
  ShownPromoCode,
  'isActive' | 'expiresAt' | 'maxUses' | 'uses'
>

export interface PromoCodeCellProps {
  promoCode: ShownPromoCode
}
