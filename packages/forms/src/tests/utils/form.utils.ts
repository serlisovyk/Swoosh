import { act, fireEvent, screen } from '@testing-library/react'

export function getInput(name: RegExp | string) {
  return screen.getByLabelText<HTMLInputElement>(name)
}

export function getEmail() {
  return getInput(/^Email/)
}

export function getPassword() {
  return getInput(/^Password \*$/)
}

export function getButton() {
  return screen.getByRole<HTMLButtonElement>('button', { name: 'Send' })
}

export function type(input: HTMLElement, value: string) {
  fireEvent.change(input, { target: { value } })
}

export async function press() {
  await act(async () => void fireEvent.click(getButton()))
}
