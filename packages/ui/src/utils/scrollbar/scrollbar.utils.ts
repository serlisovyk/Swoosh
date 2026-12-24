export function saveScrollbarWidth(): void {
  if (document.querySelector('dialog[open]')) return

  const root = document.documentElement
  const width = window.innerWidth - root.clientWidth

  root.style.setProperty('--scrollbar-width', `${width}px`)
}
