import { Form } from '@swoosh/forms'
import { RecordSection } from '@/shared/record'
import { useContactsSave } from '../../hooks'
import { CONTACTS_FIELDS } from '../../constants'
import type { ContactsBlockProps } from '../../types'
import styles from '../../styles/block-form.module.css'

export function ContactsBlock({
  contacts,
  isGuest,
  onDirtyChange,
}: ContactsBlockProps) {
  const { savedValues, save } = useContactsSave(contacts)

  return (
    <RecordSection title="Contacts">
      <Form
        className={styles.form}
        fields={CONTACTS_FIELDS}
        defaultValues={savedValues}
        submitLabel="Save contacts"
        submitClassName={styles.save}
        disabled={isGuest}
        onDirtyChange={onDirtyChange}
        onSubmit={save}
      />
    </RecordSection>
  )
}
