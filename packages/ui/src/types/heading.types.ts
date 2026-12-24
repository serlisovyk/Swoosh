import type { ComponentPropsWithRef } from 'react'

export interface HeadingProps extends ComponentPropsWithRef<'h1'> {
  level: 1 | 2 | 3
  isUppercase?: boolean
}
