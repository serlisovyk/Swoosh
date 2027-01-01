import type { useConflict } from '../hooks'

export type Conflict<Version> = ReturnType<typeof useConflict<Version>>

export interface RefusedSave {
  isPublishing: boolean
}

export interface NewestVersionButtonProps {
  isReading: boolean
  isDisabled: boolean
  onShow: () => Promise<void>
}
