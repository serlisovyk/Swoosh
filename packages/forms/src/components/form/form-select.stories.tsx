import preview from '@ui/storybook/preview'
import { FIELD_TYPE } from '../../constants'
import type { ShoeValues } from '../../tests/types'
import type { FormItem } from '../../types'
import { Form } from './form'

const fields: FormItem<ShoeValues>[] = [
  {
    type: FIELD_TYPE.SELECT,
    name: 'gender',
    label: 'Gender',
    placeholder: 'Choose',
    required: true,
    options: [
      { value: 'men', label: 'Men' },
      { value: 'women', label: 'Women' },
    ],
  },
  { type: FIELD_TYPE.COLOR, name: 'shade', label: 'Shade' },
]

const meta = preview.meta({
  title: 'Form/Select and color',
  component: Form<ShoeValues>,
  args: {
    fields,
    defaultValues: { gender: '', shade: '#1e1e1e' },
    submitLabel: 'Send',
    onSubmit: async () => undefined,
  },
})

export const Empty = meta.story()

export const Chosen = meta.story({
  args: { defaultValues: { gender: 'women', shade: '#d8c7a3' } },
})

export const Refused = meta.story({
  play: ({ canvas }) => canvas.getByRole('button', { name: 'Send' }).click(),
})
