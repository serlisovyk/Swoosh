import preview from '@ui/storybook/preview'
import { Field } from './field'
import styles from './field.module.css'

const meta = preview.meta({
  title: 'Field',
  component: Field,
  args: {
    inputId: 'email',
    label: 'Email',
    children: <input id="email" />,
  },
})

export const Plain = meta.story()

export const Required = meta.story({ args: { isRequired: true } })

export const Wrong = meta.story({
  args: { isRequired: true, error: 'Enter a correct email' },
})

export const Line = meta.story({
  args: {
    variant: 'line',
    children: (
      <input id="email" placeholder=" " className={styles.storyLineControl} />
    ),
  },
})

export const Dark = meta.story({
  args: { variant: 'dark', error: 'Enter a correct email' },
  decorators: [
    (Story) => (
      <div className={styles.storyBackdrop}>
        <Story />
      </div>
    ),
  ],
})
