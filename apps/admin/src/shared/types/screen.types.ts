import type { PropsWithChildren } from 'react'

export interface ScreenProps extends PropsWithChildren {
  heading: string
}

export interface PageProps extends ScreenProps {
  className?: string | undefined
}
