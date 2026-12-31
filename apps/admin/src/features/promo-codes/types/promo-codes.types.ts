import type { FormItem } from '@swoosh/forms'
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

export type PromoCodeField = FormItem<PromoCodeFormValues>

export type ReloadPromoCodes = () => Promise<void>

export type EditPromoCode = (promoCode: PromoCodeRow) => void

export type TogglePromoCode = (promoCode: PromoCodeRow) => Promise<void>

export interface PromoCodeCellProps {
  promoCode: ShownPromoCode
}

export interface PromoCodeColumnsParts {
  isGuest: boolean
  onEdit: EditPromoCode
  onToggle: TogglePromoCode
}

export interface PromoCodeActionsProps extends PromoCodeColumnsParts {
  promoCode: ShownPromoCode
}

export interface PromoCodeFormValues {
  code: string
  discount: string
  percent: string
  amount: string
  minimumSum: string
  expiresAt: string
  maxUses: string
  isActive: boolean
}

export interface PromoCodeSaveParts {
  promoCode: PromoCodeRow | undefined
  reload: ReloadPromoCodes
  onCreated: () => Promise<void>
  onSaved: () => void
}

export interface PromoCodeFormDialogProps {
  promoCode: PromoCodeRow | undefined
  isOpen: boolean
  reload: ReloadPromoCodes
  onCreated: () => Promise<void>
  onClose: () => void
}

export interface EndNoteText {
  text: string
  isPassed: boolean
}

export interface EndNoteProps {
  expiresAt: string
}

export interface CodeWarningProps {
  code: string
  savedCode: string
}

export interface UsesWarningProps {
  maxUses: string
  uses: number
}
