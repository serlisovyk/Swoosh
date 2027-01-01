import { toPricesNote } from '../../utils/prices-note'
import type { PricesNoteProps } from '../../types'

export function PricesNote({
  courierPrice = '',
  freeCourierFrom = '',
}: PricesNoteProps) {
  return <p aria-live="polite">{toPricesNote(courierPrice, freeCourierFrom)}</p>
}
