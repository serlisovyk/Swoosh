import { FIELD_TYPE } from '@swoosh/forms'
import { CodeWarning } from '../../components/code-warning'
import { EndNote } from '../../components/end-note'
import { KeptDiscountNote } from '../../components/kept-discount-note'
import { UsesWarning } from '../../components/uses-warning'
import {
  checkAmount,
  checkCode,
  checkExpiresAt,
  checkMaxUses,
  checkMinimumSum,
  checkPercent,
} from '../../validation/promo-code.validation'
import {
  DISCOUNT_KIND,
  MINIMUM_SUM_HINT,
  PROMO_CODE_MESSAGES,
} from '../../constants'
import type { PromoCodeField, PromoCodeRow } from '../../types'

export function createPromoCodeFields(
  promoCode: PromoCodeRow | undefined,
): PromoCodeField[] {
  const savedCode = promoCode?.code
  const uses = promoCode?.uses ?? 0

  const fields: PromoCodeField[] = [
    {
      type: FIELD_TYPE.TEXT,
      name: 'code',
      label: 'Code',
      autoComplete: 'off',
      required: true,
      check: checkCode,
      messages: PROMO_CODE_MESSAGES.code,
    },
    {
      type: FIELD_TYPE.CONTENT,
      key: 'code-warning',
      content: ({ code = '' }) =>
        savedCode && <CodeWarning code={code} savedCode={savedCode} />,
    },
    {
      type: FIELD_TYPE.RADIO,
      name: 'discount',
      label: 'Discount',
      options: [
        {
          value: DISCOUNT_KIND.PERCENT,
          label: 'Percent',
          field: {
            type: FIELD_TYPE.TEXT,
            name: 'percent',
            label: 'Percent off',
            autoComplete: 'off',
            required: true,
            visibleWhen: ({ discount }) => discount === DISCOUNT_KIND.PERCENT,
            check: checkPercent,
            messages: PROMO_CODE_MESSAGES.percent,
          },
        },
        {
          value: DISCOUNT_KIND.AMOUNT,
          label: 'Amount, $',
          field: {
            type: FIELD_TYPE.TEXT,
            name: 'amount',
            label: 'Amount off, $',
            autoComplete: 'off',
            required: true,
            visibleWhen: ({ discount }) => discount === DISCOUNT_KIND.AMOUNT,
            check: checkAmount,
            messages: PROMO_CODE_MESSAGES.amount,
          },
        },
      ],
    },
    {
      type: FIELD_TYPE.TEXT,
      name: 'minimumSum',
      label: 'Minimum sum, $',
      autoComplete: 'off',
      hint: MINIMUM_SUM_HINT,
      check: checkMinimumSum,
      messages: PROMO_CODE_MESSAGES.minimumSum,
    },
    {
      type: FIELD_TYPE.DATE_TIME,
      name: 'expiresAt',
      label: 'Ends',
      check: checkExpiresAt,
      messages: PROMO_CODE_MESSAGES.expiresAt,
    },
    {
      type: FIELD_TYPE.CONTENT,
      key: 'end-note',
      content: ({ expiresAt = '' }) => <EndNote expiresAt={expiresAt} />,
    },
    {
      type: FIELD_TYPE.TEXT,
      name: 'maxUses',
      label: 'How many uses',
      autoComplete: 'off',
      check: checkMaxUses,
      messages: PROMO_CODE_MESSAGES.maxUses,
    },
    {
      type: FIELD_TYPE.CONTENT,
      key: 'uses-warning',
      content: ({ maxUses = '' }) => (
        <UsesWarning maxUses={maxUses} uses={uses} />
      ),
    },
    { type: FIELD_TYPE.CHECKBOX, name: 'isActive', label: 'Switched on' },
  ]

  if (uses === 0) return fields

  const note: PromoCodeField = {
    type: FIELD_TYPE.CONTENT,
    key: 'kept-discount',
    content: <KeptDiscountNote />,
  }

  return [...fields, note]
}
