import { SHOP_NAME } from '@swoosh/shared'
import { Heading } from '@swoosh/ui'
import type { PageProps } from '../../types'

export function Page({ heading, className, children }: PageProps) {
  const title = `${heading} | ${SHOP_NAME}`

  return (
    <>
      <title>{title}</title>
      <Heading level={1} className={className}>
        {heading}
      </Heading>
      {children}
    </>
  )
}
