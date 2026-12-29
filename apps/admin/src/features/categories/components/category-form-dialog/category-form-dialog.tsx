import { Form } from '@swoosh/forms'
import { Dialog } from '@swoosh/ui'
import { useCategorySave } from '../../hooks'
import { createCategoryFields } from '../../utils/category-fields'
import type { CategoryFormDialogProps } from '../../types'

export function CategoryFormDialog({
  category,
  isOpen,
  reload,
  onClose,
}: CategoryFormDialogProps) {
  const { isSaving, save } = useCategorySave({
    category,
    reload,
    onSaved: onClose,
  })

  function handleCloseRequest() {
    if (!isSaving) onClose()
  }

  return (
    <Dialog
      title={category ? 'Edit category' : 'New category'}
      isOpen={isOpen}
      onClose={onClose}
      onCloseRequest={handleCloseRequest}
    >
      {isOpen && (
        <Form
          fields={createCategoryFields(category)}
          defaultValues={{
            name: category?.name ?? '',
            slug: category?.slug ?? '',
          }}
          submitLabel={category ? 'Save' : 'Create'}
          onSubmit={save}
        />
      )}
    </Dialog>
  )
}
