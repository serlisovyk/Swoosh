import { FAVORITES_MAX } from '@swoosh/shared'
import { readLocalStorage, writeLocalStorage } from '@/shared/utils'
import {
  GUEST_FAVORITES_KEY,
  NO_FAVORITE_IDS,
  PRODUCT_ID_PATTERN,
} from '../../constants'

const listeners = new Set<() => void>()

let unsavedText: string | undefined
let parsedText: string | null = null
let parsedIds = NO_FAVORITE_IDS

function isProductId(value: unknown): value is string {
  return typeof value === 'string' && PRODUCT_ID_PATTERN.test(value)
}

function parseIds(text: string | null) {
  if (!text) return NO_FAVORITE_IDS

  try {
    const value: unknown = JSON.parse(text)

    if (!Array.isArray(value) || !value.every(isProductId)) {
      return NO_FAVORITE_IDS
    }

    return value.slice(0, FAVORITES_MAX)
  } catch {
    return NO_FAVORITE_IDS
  }
}

export function readGuestFavorites() {
  const text = unsavedText ?? readLocalStorage(GUEST_FAVORITES_KEY)

  if (text !== parsedText) {
    parsedText = text
    parsedIds = parseIds(text)
  }

  return parsedIds
}

export function writeGuestFavorites(productIds: string[]) {
  const text = JSON.stringify(productIds.slice(0, FAVORITES_MAX))

  writeLocalStorage(GUEST_FAVORITES_KEY, text)

  const isSaved = readLocalStorage(GUEST_FAVORITES_KEY) === text

  unsavedText = isSaved ? undefined : text
  listeners.forEach((notify) => notify())
}

export function subscribeToGuestFavorites(onChange: () => void) {
  listeners.add(onChange)
  window.addEventListener('storage', onChange)

  return () => {
    listeners.delete(onChange)
    window.removeEventListener('storage', onChange)
  }
}
