import type { useConflict } from '../hooks/use-conflict'

export type Conflict<Version> = ReturnType<typeof useConflict<Version>>

export interface RefusedSave {
  isPublishing: boolean
}

export interface NewestVersionButtonProps {
  isReading: boolean
  isDisabled: boolean
  onShow: () => Promise<void>
}
