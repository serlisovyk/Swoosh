import type { PropsWithChildren } from 'react'

export interface AuthPageProps extends PropsWithChildren {
  title: string
}

export interface AuthSwitchProps extends PropsWithChildren {
  path: string
  title: string
  linkText: string
}
