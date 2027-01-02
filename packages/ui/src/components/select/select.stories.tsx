import { Button } from '@ui/components/button'
import { Dialog } from '@ui/components/dialog'
import { Drawer } from '@ui/components/drawer'
import { useOpen } from '@ui/hooks'
import preview from '@ui/storybook/preview'
import { preventDefault } from '@ui/utils'
import type { SelectProps } from '@ui/types'
import { Select } from './select'
import styles from './select.module.css'

function swatch(color: string) {
  return (
    <svg width="12" height="12" aria-hidden="true">
      <circle cx="6" cy="6" r="5.5" fill={color} stroke="#d6d6d6" />
    </svg>
  )
}

const orders = [
  { value: 'price-desc', label: 'Price: high to low' },
  { value: 'price-asc', label: 'Price: low to high' },
  { value: 'newest', label: 'Newest first' },
  { value: 'rating', label: 'Best rated' },
]

const colors = [
  { value: 'black', label: 'Black', addon: swatch('#000') },
  { value: 'blue', label: 'Blue', addon: swatch('#4070bc') },
  { value: 'green', label: 'Green', addon: swatch('#11a342') },
  { value: 'red', label: 'Red', addon: swatch('#f81d2a') },
  { value: 'white', label: 'White', addon: swatch('#fff') },
]

const sizes = Array.from({ length: 25 }, (_, index) => {
  const size = String(index + 30)

  return { value: size, label: `${size} (EU)` }
})

const materials = [
  { value: 'leather', label: 'Leather' },
  {
    value: 'mesh',
    label: 'Breathable recycled engineered mesh with suede overlays',
  },
  { value: 'textile', label: 'Textile' },
]

function SelectInDialog(selectProps: SelectProps) {
  const { isOpen, open, close } = useOpen()

  return (
    <>
      <Button onClick={open}>Open</Button>
      <Dialog title="Filters" isOpen={isOpen} onClose={close}>
        <Select {...selectProps} />
      </Dialog>
    </>
  )
}

function SelectInDrawer(selectProps: SelectProps) {
  const { isOpen, open, close } = useOpen()

  return (
    <>
      <Button onClick={open}>Open</Button>
      <Drawer aria-label="Filters" isOpen={isOpen} onClose={close}>
        <Select {...selectProps} />
      </Drawer>
    </>
  )
}

const meta = preview.meta({
  title: 'Select',
  component: Select,
  args: { label: 'Color', options: colors, placeholder: 'Any' },
})

export const Empty = meta.story({})

export const Chosen = meta.story({ args: { defaultValue: 'blue' } })

export const Focused = meta.story({
  play: ({ canvas }) => {
    canvas.getByRole('combobox').focus()
  },
})

export const Opened = meta.story({
  args: { defaultValue: 'blue' },
  play: ({ canvas }) => {
    canvas.getByRole('combobox').click()
  },
})

export const Sorting = meta.story({
  args: {
    label: 'Sort by:',
    options: orders,
    defaultValue: 'price-desc',
    isLabelInline: true,
  },
})

export const Filter = meta.story({
  args: {
    label: 'Size',
    options: sizes,
    defaultValue: '45',
    variant: 'plain',
    isLabelInline: true,
  },
})

export const Several = meta.story({
  args: { isMultiple: true, defaultValue: ['black', 'white'] },
})

export const SeveralFilter = meta.story({
  args: {
    isMultiple: true,
    defaultValue: ['red'],
    variant: 'plain',
    isLabelInline: true,
  },
})

export const LongList = meta.story({
  args: { label: 'Size', options: sizes },
})

export const LongName = meta.story({
  args: { label: 'Material', options: materials, defaultValue: 'mesh' },
})

export const Wrong = meta.story({
  args: { required: true, error: 'Choose a color' },
})

export const Disabled = meta.story({
  args: { defaultValue: 'blue', disabled: true },
})

export const PlainWrong = meta.story({
  args: { variant: 'plain', required: true, error: 'Choose a color' },
})

export const PlainDisabled = meta.story({
  args: { variant: 'plain', defaultValue: 'blue', disabled: true },
})

export const AtScreenBottom = meta.story({
  render: (args) => (
    <div className={styles.storyAtBottom}>
      <Select {...args} />
    </div>
  ),
})

export const InDialog = meta.story({
  render: (args) => <SelectInDialog {...args} />,
})

export const InDrawer = meta.story({
  render: (args) => <SelectInDrawer {...args} />,
})

export const InForm = meta.story({
  args: { name: 'color', isMultiple: true, required: true },
  render: (args) => (
    <form onSubmit={preventDefault}>
      <Select {...args} />
      <button type="submit">Send</button>
    </form>
  ),
})
