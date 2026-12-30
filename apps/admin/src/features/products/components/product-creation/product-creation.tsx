import { useIsGuest } from '@/shared/session'
import { useProductCreation } from '../../hooks/use-product-creation'
import { toFormValues } from '../../utils/product-values'
import {
  DRAFT_NOTE,
  GUEST_PRODUCT_NOTE,
  STOCK_BEFORE_DRAFT_NOTE,
} from '../../constants'
import { ProductForm } from '../product-form'
import { ProductStateLine } from '../product-panel'

export function ProductCreation() {
  const isGuest = useIsGuest()
  const { create } = useProductCreation()

  const panel = {
    state: <ProductStateLine product={undefined} />,
    afterSubmit: (
      <>
        {isGuest && <p>{GUEST_PRODUCT_NOTE}</p>}
        <p>{DRAFT_NOTE}</p>
      </>
    ),
  }

  return (
    <ProductForm
      product={undefined}
      defaultValues={toFormValues()}
      panel={panel}
      stock={<p>{STOCK_BEFORE_DRAFT_NOTE}</p>}
      submitLabel="Create draft"
      onSubmit={create}
    />
  )
}
