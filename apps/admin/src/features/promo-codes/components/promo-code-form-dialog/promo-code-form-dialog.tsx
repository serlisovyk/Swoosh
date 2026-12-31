import { Form } from '@swoosh/forms'
import { Dialog } from '@swoosh/ui'
import { usePromoCodeSave } from '../../hooks'
import { createPromoCodeFields, toFormValues } from '../../utils'
import type { PromoCodeFormDialogProps } from '../../types'

export function PromoCodeFormDialog({
  promoCode,
  isOpen,
  reload,
  onCreated,
  onClose,
}: PromoCodeFormDialogProps) {
  const { isSaving, save } = usePromoCodeSave({
    promoCode,
    reload,
    onCreated,
    onSaved: onClose,
  })

  function handleCloseRequest() {
    if (!isSaving) onClose()
  }

  return (
    <Dialog
      title={promoCode ? 'Edit promo code' : 'New promo code'}
      isOpen={isOpen}
      onClose={onClose}
      onCloseRequest={handleCloseRequest}
    >
      {isOpen && (
        <Form
          fields={createPromoCodeFields(promoCode)}
          defaultValues={toFormValues(promoCode)}
          submitLabel={promoCode ? 'Save' : 'Create'}
          onSubmit={save}
        />
      )}
    </Dialog>
  )
}
