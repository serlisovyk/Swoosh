import { Form } from '@swoosh/forms'
import { useIsGuest } from '@/shared/session'
import { useCategoryOptions } from '../../hooks'
import { createProductFields } from '../../utils'
import type { ProductFormProps } from '../../types'
import { CategoriesNotice } from './categories-notice'
import styles from './product-form.module.css'

export function ProductForm({
  product,
  source,
  panel,
  stock,
  photos,
  formKey,
  ...formProps
}: ProductFormProps) {
  const isGuest = useIsGuest()

  const { categories, ...categoriesState } = useCategoryOptions(
    product ?? source,
  )

  const fields = createProductFields(
    {
      product,
      isCopy: Boolean(source),
      categories,
      categoriesNotice: <CategoriesNotice {...categoriesState} />,
      panel,
      photos,
    },
    {
      main: styles.main,
      section: styles.section,
      pair: styles.pair,
      marks: styles.marks,
      color: styles.color,
      panel: styles.panel,
      actions: styles.actions,
      notes: styles.notes,
    },
  )

  return (
    <div className={styles.layout}>
      <Form
        key={formKey}
        {...formProps}
        fields={fields}
        className={styles.form}
        disabled={isGuest}
      />
      <div className={styles.stock}>{stock}</div>
    </div>
  )
}
