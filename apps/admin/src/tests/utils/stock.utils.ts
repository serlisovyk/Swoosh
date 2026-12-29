import { fireEvent, screen, within } from '@testing-library/react'

export async function openStock(name = 'Meadow Runner') {
  const button = await screen.findByRole('button', { name })

  fireEvent.click(button)

  return button
}

export function getStock() {
  return within(screen.getByRole('form', { name: 'Stock of Meadow Runner' }))
}

export function getPreviews() {
  const previews = getStock().getAllByRole('status')

  return previews.map((preview) => preview.textContent).filter(Boolean)
}

export function getField(size: string) {
  return screen.getByRole<HTMLInputElement>('textbox', {
    name: `Change of ${size}`,
  })
}

export function type(size: string, text: string) {
  fireEvent.change(getField(size), { target: { value: text } })
}

export function pressSave() {
  fireEvent.click(screen.getByRole('button', { name: 'Save stock' }))
}
