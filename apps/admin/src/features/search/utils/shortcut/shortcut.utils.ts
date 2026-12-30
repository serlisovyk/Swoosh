import {
  MAC_PATTERN,
  MAC_SHORTCUT,
  OTHER_SHORTCUT,
  SHORTCUT_CODE,
} from '../../constants'
import type { SearchShortcut } from '../../types'

function isMac() {
  return MAC_PATTERN.test(navigator.userAgent)
}

export function readShortcut(): SearchShortcut {
  if (isMac()) return MAC_SHORTCUT

  return OTHER_SHORTCUT
}

export function isSearchShortcut(event: KeyboardEvent): boolean {
  const { code, ctrlKey, metaKey, altKey, shiftKey } = event

  const isModifierDown = isMac() ? metaKey : ctrlKey
  const hasOtherModifier = altKey || shiftKey

  return code === SHORTCUT_CODE && isModifierDown && !hasOtherModifier
}
