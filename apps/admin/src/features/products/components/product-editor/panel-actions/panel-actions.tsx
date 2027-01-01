import { NewestVersionButton } from '@/shared/conflict'
import { PRODUCT_STATE } from '../../../constants'
import type { PanelActionsProps } from '../../../types'
import { TakeOffButton } from '../../product-panel'
import { ProductTools } from '../../product-tools'

export function PanelActions({
  productId,
  productState,
  hasUnsaved,
  hasConflict,
  isReading,
  isSaving,
  isTakingOff,
  onShowNewest,
  onTakeOff,
}: PanelActionsProps) {
  return (
    <>
      {hasConflict && (
        <NewestVersionButton
          isReading={isReading}
          isDisabled={isSaving}
          onShow={onShowNewest}
        />
      )}
      {productState === PRODUCT_STATE.ON_SALE && (
        <TakeOffButton
          isTakingOff={isTakingOff}
          isDisabled={isSaving || isReading}
          onClick={() => void onTakeOff()}
        />
      )}
      <ProductTools productId={productId} hasUnsaved={hasUnsaved} />
    </>
  )
}
