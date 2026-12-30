import preview from '@ui/storybook/preview'
import { FIELD_TYPE } from '../../constants'
import type { PageValues } from '../../tests/types'
import { Form } from './form'

const meta = preview.meta({
  title: 'Form/Several buttons',
  component: Form<PageValues>,
  args: {
    fields: [{ type: FIELD_TYPE.TEXT, name: 'title', label: 'Title' }],
    defaultValues: { title: 'Trail', address: '' },
    submitLabel: 'Save draft',
    submitVariant: 'outline',
    submitActions: [{ value: 'publish', label: 'Publish', variant: 'orange' }],
    onSubmit: async () => undefined,
  },
})

export const TwoButtons = meta.story()

export const Busy = meta.story({ args: { isBusy: true } })

export const Disabled = meta.story({ args: { disabled: true } })
