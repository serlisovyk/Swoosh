import type { CONTROL_SIZE } from '@ui/constants'

export type ControlSize = (typeof CONTROL_SIZE)[keyof typeof CONTROL_SIZE]
