'use client'

import { useId } from 'react'
import type { FieldValues } from 'react-hook-form'
import { IconButton, joinClassNames } from '@swoosh/ui'
import type { ListRowProps } from '../../../../types'
import { FieldView } from '../../field-view'
import styles from './list-row.module.css'

export function ListRow<Values extends FieldValues>({
  list,
  form,
  index,
  items,
  storedItem,
  onRemove,
}: ListRowProps<Values>) {
  const { createFields, getRemoveLabel, getRemovalReason, itemClassName } = list

  const reasonId = useId()

  const item = items[index] ?? storedItem

  const context = { index, item, items }

  const fields = createFields(context)
  const removeLabel = getRemoveLabel(context)
  const removalReason = getRemovalReason?.(context)

  return (
    <div data-list-row className={joinClassNames(styles.row, itemClassName)}>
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
