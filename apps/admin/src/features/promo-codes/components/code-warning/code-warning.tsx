import type { CodeWarningProps } from '../../types'

export function CodeWarning({ code, savedCode }: CodeWarningProps) {
  const isSame = code.trim().toUpperCase() === savedCode

  if (isSame) return

  return <p role="alert">Buyers can no longer use {savedCode}.</p>
}
