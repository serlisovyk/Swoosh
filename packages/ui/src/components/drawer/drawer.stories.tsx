import { Button } from '@ui/components/button'
import { useOpen } from '@ui/hooks'
import preview from '@ui/storybook/preview'
import type { DrawerProps } from '@ui/types'
import { Drawer } from './drawer'

type DrawerExampleProps = Omit<DrawerProps, 'isOpen' | 'onClose'>

const LINES = Array.from({ length: 30 }, (_, index) => index + 1)

function DrawerExample(drawerProps: DrawerExampleProps) {
  const { isOpen, open, close } = useOpen()

  return (
    <>
      <Button onClick={open}>Open</Button>
      <Drawer {...drawerProps} isOpen={isOpen} onClose={close} />
    </>
  )
}

const meta = preview.meta({
  title: 'Drawer',
  component: DrawerExample,
  args: {
    'aria-label': 'Menu',
    children: (
      <ul>
        {['Catalog', 'Delivery', 'Contacts'].map((page) => (
          <li key={page}>
            <a href={`#${page.toLowerCase()}`}>{page}</a>
          </li>
        ))}
      </ul>
    ),
  },
})

export const Short = meta.story()

export const LongContent = meta.story({
  args: {
    children: LINES.map((line) => <p key={line}>Menu line {line}</p>),
  },
})

export const OverLongPage = meta.story({
  render: (args) => (
    <>
      <DrawerExample {...args} />
      {LINES.map((line) => (
        <p key={line}>Line {line} of the page behind the panel.</p>
      ))}
    </>
  ),
})
