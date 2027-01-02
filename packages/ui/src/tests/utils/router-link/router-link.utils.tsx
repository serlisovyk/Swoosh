import type { ComponentPropsWithRef } from 'react'

export function RouterLink({
  children,
  ...linkProps
}: ComponentPropsWithRef<'a'>) {
  return (
    <a {...linkProps} data-router>
      {children}
    </a>
  )
}
