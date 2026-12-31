import preview from '@ui/storybook/preview'
import { FIELD_TYPE } from '../../constants'
import type { EventValues } from '../../tests/types'
import type { FormItem } from '../../types'
import { Form } from './form'

const fields: FormItem<EventValues>[] = [
  { type: FIELD_TYPE.DATE_TIME, name: 'startsAt', label: 'Starts' },
]

const meta = preview.meta({
  title: 'Form/Date with a time',
  component: Form<EventValues>,
  args: {
    fields,
    defaultValues: { startsAt: '' },
    submitLabel: 'Send',
    onSubmit: async () => undefined,
  },
})

export const Empty = meta.story()

export const Chosen = meta.story({
  args: { defaultValues: { startsAt: '2027-01-15T18:00' } },
})
