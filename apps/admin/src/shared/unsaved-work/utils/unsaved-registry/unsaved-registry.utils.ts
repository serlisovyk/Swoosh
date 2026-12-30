import type { UnsavedHolder } from '../../types'

let current: UnsavedHolder | undefined

export function holdUnsaved(holder: UnsavedHolder) {
  current = holder

  return () => {
    if (current === holder) current = undefined
  }
}

export function hasUnsavedWork(): boolean {
  return Boolean(current)
}

export function confirmLeave(path: string): Promise<boolean> {
  return current?.confirmLeave(path) ?? Promise.resolve(true)
}
