import { Form } from '@swoosh/forms'
import { Dialog } from '@swoosh/ui'
import { useShopSave } from '../../hooks'
import { toShopValues } from '../../utils'
import { NEW_SHOP, SHOP_FIELDS } from '../../constants'
import type { ShopFormDialogProps } from '../../types'

export function ShopFormDialog({
  shop,
  isOpen,
  reload,
  onClose,
}: ShopFormDialogProps) {
  const { isSaving, save } = useShopSave({ shop, reload, onSaved: onClose })

  function handleCloseRequest() {
    if (!isSaving) onClose()
  }

  return (
    <Dialog
      title={shop ? 'Edit shop' : 'New shop'}
      isOpen={isOpen}
      onClose={onClose}
      onCloseRequest={handleCloseRequest}
    >
      {isOpen && (
        <Form
          fields={SHOP_FIELDS}
          defaultValues={shop ? toShopValues(shop) : NEW_SHOP}
          submitLabel={shop ? 'Save' : 'Create'}
          onSubmit={save}
        />
      )}
    </Dialog>
  )
}
