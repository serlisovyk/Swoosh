import type { FieldValues } from 'react-hook-form'
import { FIELD_TYPE } from '../../../constants'
import type { FormItemViewProps } from '../../../types'
import { ComputedContent } from '../computed-content'
import { ConditionalField } from '../conditional-field'
import { FormEnd } from '../form-end'
import { FormField } from '../form-field'
import { ListField } from '../list-field'

export function FormItemView<Values extends FieldValues>({
  item,
  form,
}: FormItemViewProps<Values>) {
  if (item.type === FIELD_TYPE.CONTENT) {
    const { content } = item

    if (typeof content !== 'function') return content

    return <ComputedContent content={content} control={form.control} />
  }

  if (item.type === FIELD_TYPE.SUBMIT) return <FormEnd {...form.end} />

  if (item.type === FIELD_TYPE.GROUP) {
    const Block = item['aria-label'] ? 'section' : 'div'

    return (
      <Block className={item.className} aria-label={item['aria-label']}>
        {item.fields.map((child) => (
          <FormItemView
            key={'key' in child ? child.key : child.name}
            item={child}
            form={form}
          />
        ))}
      </Block>
    )
  }

  if (item.type === FIELD_TYPE.LIST) {
    return <ListField list={item} form={form} />
  }

  if (item.visibleWhen) return <ConditionalField field={item} form={form} />

  return <FormField field={item} form={form} />
}
