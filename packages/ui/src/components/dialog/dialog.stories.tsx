import { useState } from 'react'
import { Button } from '@ui/components/button'
import preview from '@ui/storybook/preview'
import type { DialogProps } from '@ui/types'
import { Dialog } from './dialog'

type DialogExampleProps = Omit<DialogProps, 'isOpen' | 'onClose'>

const SIZES = ['36', '37', '38', '39', '40', '41', '42', '43', '44', '45', '46']

const PARAGRAPHS = Array.from({ length: 20 }, (_, index) => index + 1)

function DialogExample(dialogProps: DialogExampleProps) {
  const [isOpen, setIsOpen] = useState(false)

  return (
    <>
      <Button onClick={() => setIsOpen(true)}>Open</Button>
      <Dialog
        {...dialogProps}
        isOpen={isOpen}
        onClose={() => setIsOpen(false)}
      />
    </>
  )
}

function GuardedDialogExample(dialogProps: DialogExampleProps) {
  const [isOpen, setIsOpen] = useState(false)

  function askToClose() {
    if (window.confirm('Close the window?')) setIsOpen(false)
  }

  return (
    <>
      <Button onClick={() => setIsOpen(true)}>Open</Button>
      <Dialog
        {...dialogProps}
        isOpen={isOpen}
        onClose={() => setIsOpen(false)}
        onCloseRequest={askToClose}
      />
    </>
  )
}

const meta = preview.meta({
  title: 'Dialog',
  component: DialogExample,
  args: {
    title: 'Leave a review',
    children: (
      <>
        <p>Tell other buyers how the pair fits.</p>
        <Button>Send</Button>
      </>
    ),
  },
})

export const Short = meta.story()

export const WideWithTable = meta.story({
  args: {
    title: 'Size guide',
    isWide: true,
    children: (
      <table>
        <tbody>
          {['EU', 'US', 'CM'].map((system) => (
            <tr key={system}>
              <th scope="row">{system}</th>
              {SIZES.map((size) => (
                <td key={size}>
                  <Button variant="outline">{size}</Button>
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    ),
  },
})

export const LongContent = meta.story({
  args: {
    title: 'How to measure your foot',
    children: PARAGRAPHS.map((step) => (
      <p key={step}>
        Step {step}. Put your foot on a sheet of paper, mark the two farthest
        points and measure the distance between them.
      </p>
    )),
  },
})

export const FullScreenOnPhone = meta.story({
  args: {
    title: 'Search',
    isFullScreenOnPhone: true,
    children: <p>On a narrow screen the window takes all of it.</p>,
  },
})

export const ClosedByRequest = meta.story({
  render: (args) => <GuardedDialogExample {...args} />,
})

export const OverLongPage = meta.story({
  render: (args) => (
    <>
      <DialogExample {...args} />
      {PARAGRAPHS.map((line) => (
        <p key={line}>Line {line} of the page behind the window.</p>
      ))}
    </>
  ),
})
