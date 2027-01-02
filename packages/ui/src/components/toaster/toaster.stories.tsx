import { Button } from '@ui/components/button'
import { Dialog } from '@ui/components/dialog'
import { Drawer } from '@ui/components/drawer'
import { useOpen } from '@ui/hooks'
import preview from '@ui/storybook/preview'
import { toast } from '@ui/utils'
import { Toaster } from './toaster'

interface ToasterExampleProps {
  onShow: () => void
}

function showSuccess() {
  toast.success('Added to cart')
}

function showError() {
  toast.error('Could not save the changes')
}

function showLongText() {
  toast.success(
    'Nike Air Max 90 Flyknit, size 42.5, was added to your cart. Delivery takes three to five working days.',
  )
  toast.error(`Could not send the letter to ${'jane'.repeat(12)}@example.com`)
}

function showThree() {
  showSuccess()
  showError()
  toast.success('Your review was sent')
}

function ToasterExample({ onShow }: ToasterExampleProps) {
  return (
    <>
      <Button onClick={onShow}>Show</Button>
      <Toaster />
    </>
  )
}

function DialogExample({ onShow }: ToasterExampleProps) {
  const { isOpen, open, close } = useOpen()

  function handleSave() {
    close()
    onShow()
  }

  return (
    <>
      <Button onClick={open}>Open</Button>
      <Dialog title="Leave a review" isOpen={isOpen} onClose={close}>
        <Button onClick={onShow}>Show</Button>
        <Button onClick={handleSave}>Save and close</Button>
      </Dialog>
      <Toaster />
    </>
  )
}

function DrawerExample({ onShow }: ToasterExampleProps) {
  const { isOpen, open, close } = useOpen()

  return (
    <>
      <Button onClick={open}>Open</Button>
      <Drawer aria-label="Menu" isOpen={isOpen} onClose={close}>
        <Button onClick={onShow}>Show</Button>
      </Drawer>
      <Toaster />
    </>
  )
}

const meta = preview.meta({
  title: 'Toaster',
  component: ToasterExample,
  args: { onShow: showSuccess },
})

export const Success = meta.story()

export const Failure = meta.story({ args: { onShow: showError } })

export const LongText = meta.story({ args: { onShow: showLongText } })

export const ThreeAtOnce = meta.story({ args: { onShow: showThree } })

export const OverDialog = meta.story({
  args: { onShow: showError },
  render: (args) => <DialogExample {...args} />,
})

export const OverDrawer = meta.story({
  args: { onShow: showError },
  render: (args) => <DrawerExample {...args} />,
})
