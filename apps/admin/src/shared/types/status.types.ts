import type { PropsWithChildren } from 'react'

export type StatusTone = 'orange' | 'blue' | 'green' | 'red' | 'grey'

export interface StatusDotProps extends PropsWithChildren {
  tone: StatusTone
}
