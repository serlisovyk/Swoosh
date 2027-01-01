function isTextControl(
  control: unknown,
): control is HTMLInputElement | HTMLTextAreaElement {
  return (
    control instanceof HTMLInputElement ||
    control instanceof HTMLTextAreaElement
  )
}

export function emptyFields(
  { form }: HTMLButtonElement,
  names: readonly string[],
) {
  for (const name of names) {
    const control = form?.elements.namedItem(name)

    if (!isTextControl(control)) continue

    control.focus()
    control.setRangeText('', 0, control.value.length)
    control.dispatchEvent(new Event('input', { bubbles: true }))
  }
}
