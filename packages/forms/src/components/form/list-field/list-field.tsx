'use client'

import { useRef } from 'react'
import { flushSync } from 'react-dom'
import { get, useFieldArray, useWatch, type FieldValues } from 'react-hook-form'
import { Button, joinClassNames } from '@swoosh/ui'
import { isListValue } from '../../../utils'
import { LIST_CONTROL_SELECTOR, LIST_ROW_SELECTOR } from '../../../constants'
import type { ListFieldProps, ListItem } from '../../../types'
import { ListRow } from './list-row'
import styles from './list-field.module.css'

export function ListField<Values extends FieldValues>({
  list,
  form,
}: ListFieldProps<Values>) {
  const { name, addLabel, maxItems, className } = list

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
    <div ref={listRef} className={joinClassNames(styles.list, className)}>
      {fields.map((field, index) => (
        <ListRow
          key={field.id}
          list={list}
          form={form}
          index={index}
          items={items}
          storedItem={field}
          onRemove={() => handleRemove(index)}
        />
      ))}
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
