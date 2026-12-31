import { toUsesWarning } from '../../utils/uses-warning'
import type { UsesWarningProps } from '../../types'

export function UsesWarning({ maxUses, uses }: UsesWarningProps) {
  const warning = toUsesWarning(maxUses, uses)

  if (!warning) return

  return <p role="alert">{warning}</p>
}
