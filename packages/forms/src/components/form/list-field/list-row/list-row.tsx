'use client'

import { useId } from 'react'
import type { FieldValues } from 'react-hook-form'
import { IconButton } from '@swoosh/ui'
import type { ListRowProps } from '../../../../types'
import { FieldView } from '../../field-view'
import styles from './list-row.module.css'

export function ListRow<Values extends FieldValues>({
  fields,
  form,
  removeLabel,
  removalReason,
  className,
  onRemove,
}: ListRowProps<Values>) {
  const reasonId = useId()

  return (
    <div data-list-row className={[styles.row, className].join(' ')}>
      {fields.map((field) => (
        <FieldView key={field.name} field={field} form={form} />
      ))}
      <IconButton
        icon="trash"
        aria-label={removeLabel}
        aria-describedby={removalReason ? reasonId : undefined}
        className={styles.remove}
        disabled={form.isDisabled || Boolean(removalReason)}
        onClick={onRemove}
      />
      {removalReason && (
        <p id={reasonId} className={styles.reason}>
          {removalReason}
        </p>
      )}
    </div>
  )
}
