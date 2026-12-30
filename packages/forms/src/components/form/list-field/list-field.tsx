'use client'

import { useRef } from 'react'
import { flushSync } from 'react-dom'
import { get, useFieldArray, useWatch, type FieldValues } from 'react-hook-form'
import { Button } from '@swoosh/ui'
import { isListValue } from '../../../utils'
import { LIST_CONTROL_SELECTOR, LIST_ROW_SELECTOR } from '../../../constants'
import type { ListFieldProps, ListItem } from '../../../types'
import { ListRow } from './list-row'
import styles from './list-field.module.css'

export function ListField<Values extends FieldValues>({
  list,
  form,
}: ListFieldProps<Values>) {
  const { name, addLabel, maxItems, className, itemClassName } = list

  const { control, isDisabled, end } = form

  const listRef = useRef<HTMLDivElement>(null)

  const { fields, append, remove } = useFieldArray({ control, name })

  const values: unknown = useWatch({ control })
  const watched: unknown = get(values, name)

  const items: ListItem<Values>[] = isListValue<Values>(watched) ? watched : []

  const isFull = maxItems !== undefined && items.length >= maxItems

  function handleAdd() {
    if (end.isSubmitting) return

    append(list.createItem(items))
  }

  function handleRemove(index: number) {
    if (end.isSubmitting) return

    flushSync(() => remove(index))

    const rows = listRef.current?.querySelectorAll(LIST_ROW_SELECTOR)
    const neighbor = rows?.[Math.min(index, rows.length - 1)]

    neighbor?.querySelector<HTMLElement>(LIST_CONTROL_SELECTOR)?.focus()
  }

  return (
    <div ref={listRef} className={[styles.list, className].join(' ')}>
      {fields.map((field, index) => {
        const item = items[index] ?? field

        const context = { index, item, items }

        return (
          <ListRow
            key={field.id}
            fields={list.createFields(context)}
            form={form}
            removeLabel={list.getRemoveLabel(context)}
            removalReason={list.getRemovalReason?.(context)}
            className={itemClassName}
            onRemove={() => handleRemove(index)}
          />
        )
      })}
      <Button
        variant="outline"
        icon="plus"
        className={styles.add}
        disabled={isDisabled || isFull}
        onClick={handleAdd}
      >
        {addLabel}
      </Button>
    </div>
  )
}
