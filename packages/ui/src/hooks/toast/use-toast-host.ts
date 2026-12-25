import { useSyncExternalStore } from 'react'

function subscribe(onChange: () => void) {
  const observer = new MutationObserver(onChange)

  observer.observe(document.body, {
    subtree: true,
    childList: true,
    attributeFilter: ['open'],
  })

  return () => observer.disconnect()
}

function getHost() {
  const dialogs = document.querySelectorAll<HTMLElement>('dialog[open]')

  return dialogs[dialogs.length - 1] ?? document.body
}

export function useToastHost() {
  return useSyncExternalStore(subscribe, getHost, () => null)
}
