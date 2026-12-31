export function toPublicationButtonId(id: string) {
  return `article-${id}-publication`
}

export function toDeleteButtonId(id: string) {
  return `article-${id}-delete`
}

export function focusPublicationButton(id: string) {
  document.getElementById(toPublicationButtonId(id))?.focus()
}
