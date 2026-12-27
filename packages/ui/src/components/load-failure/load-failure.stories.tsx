import preview from '@ui/storybook/preview'
import { LoadFailure } from './load-failure'

const meta = preview.meta({
  title: 'LoadFailure',
  component: LoadFailure,
  args: { message: 'The orders could not be loaded right now.' },
})

export const WithRetry = meta.story({ args: { onRetry: async () => {} } })

export const MessageOnly = meta.story()
