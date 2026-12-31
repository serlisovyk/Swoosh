import { formatPrice } from '@swoosh/shared'
import type { TableColumn } from '@swoosh/ui'
import { formatDateTime } from '@/shared/utils'
import { PromoCodeActions } from '../../components/promo-code-actions'
import { StateCell } from '../../components/state-cell'
import type { PromoCodeColumnsParts, ShownPromoCode } from '../../types'
import { toCodeText, toDiscountText, toUsesText } from '../promo-code-text'

export function createPromoCodeColumns({
  isGuest,
  onEdit,
  onToggle,
}: PromoCodeColumnsParts): TableColumn<ShownPromoCode>[] {
  return [
    {
      id: 'code',
      header: 'Code',
      hasLongWords: true,
      renderCell: toCodeText,
    },
    {
      id: 'discount',
      header: 'Discount',
      renderCell: toDiscountText,
    },
    {
      id: 'minimum',
      header: 'Minimum',
      renderCell: ({ minimumSum }) =>
        minimumSum !== null && formatPrice(minimumSum),
    },
    {
      id: 'ends',
      header: 'Ends',
      renderCell: ({ expiresAt }) => expiresAt && formatDateTime(expiresAt),
    },
    {
      id: 'used',
      header: 'Used',
      renderCell: toUsesText,
    },
    {
      id: 'state',
      header: 'State',
      renderCell: (promoCode) => <StateCell promoCode={promoCode} />,
    },
    {
      id: 'actions',
      header: 'Actions',
      renderCell: (promoCode) => (
        <PromoCodeActions
          promoCode={promoCode}
          isGuest={isGuest}
          onEdit={onEdit}
          onToggle={onToggle}
        />
      ),
    },
  ]
}
