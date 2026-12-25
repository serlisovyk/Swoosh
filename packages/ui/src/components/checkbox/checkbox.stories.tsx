import preview from '@ui/storybook/preview'
import { CONTROL_SIZE } from '@ui/constants'
import { Checkbox } from './checkbox'

const consent = (
  <>
    I accept the processing of my personal data under the{' '}
    <a href="#privacy">privacy policy</a>
  </>
)

const meta = preview.meta({
  title: 'Checkbox',
  component: Checkbox,
  args: { label: 'Create an account' },
})

export const Empty = meta.story()

export const Checked = meta.story({ args: { defaultChecked: true } })

export const Consent = meta.story({
  args: { label: consent, size: CONTROL_SIZE.small, required: true },
})

export const Wrong = meta.story({
  args: {
    label: consent,
    size: CONTROL_SIZE.small,
    required: true,
    error: 'You have to accept the privacy policy',
  },
})

export const Disabled = meta.story({ args: { disabled: true } })

export const DisabledChecked = meta.story({
  args: { disabled: true, defaultChecked: true },
})

export const Focused = meta.story({
  play: ({ canvas }) => {
    canvas.getByRole('checkbox').focus()
  },
})

export const RequiredInForm = meta.story({
  args: { label: consent, required: true, name: 'consent' },
  render: (args) => (
    <form>
      <Checkbox {...args} />
      <button type="submit">Send</button>
    </form>
  ),
})
