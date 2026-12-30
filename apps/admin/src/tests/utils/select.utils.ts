import { fireEvent, screen, within } from '@testing-library/react'

export function chooseOption(label: string | RegExp, option: string) {
  fireEvent.click(screen.getByRole('combobox', { name: label }))

  const list = screen.getByRole('listbox', { name: label, hidden: true })

  fireEvent.click(
    within(list).getByRole('option', { name: option, hidden: true }),
  )
}
