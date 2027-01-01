import { Form } from '@swoosh/forms'
import { RecordSection } from '@/shared/record'
import { usePricesSave } from '../../hooks'
import { PRICES_FIELDS } from '../../constants'
import type { DeliveryBlockProps } from '../../types'
import styles from '../../styles/block-form.module.css'

export function DeliveryBlock({
  delivery,
  isGuest,
  onDirtyChange,
}: DeliveryBlockProps) {
  const { savedValues, save } = usePricesSave(delivery)

  return (
    <RecordSection title="Delivery">
      <Form
        className={styles.form}
        fields={PRICES_FIELDS}
        defaultValues={savedValues}
        submitLabel="Save prices"
        submitClassName={styles.save}
        disabled={isGuest}
        onDirtyChange={onDirtyChange}
        onSubmit={save}
      />
    </RecordSection>
  )
}
