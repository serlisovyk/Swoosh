import { MAX_TOASTS, TOAST_TYPE } from '@ui/constants'
import type { ToastMessage, ToastType } from '@ui/types'

const listeners = new Set<() => void>()

let messages: ToastMessage[] = []
let lastId = 0

function publish(next: ToastMessage[]) {
  messages = next
  listeners.forEach((listener) => listener())
}

function addToast(type: ToastType, text: string) {
  lastId += 1

  const others = messages.filter(
    (message) => message.type !== type || message.text !== text,
  )
  const added = { id: lastId, type, text }

  publish([...others, added].slice(-MAX_TOASTS))
}

export const toast = {
  success: (text: string) => addToast(TOAST_TYPE.SUCCESS, text),
  error: (text: string) => addToast(TOAST_TYPE.ERROR, text),
}

export function dismissToast(id: number) {
  publish(messages.filter((message) => message.id !== id))
}

export function subscribeToasts(listener: () => void) {
  listeners.add(listener)

  return () => {
    listeners.delete(listener)
  }
}

export function getToasts() {
  return messages
}
