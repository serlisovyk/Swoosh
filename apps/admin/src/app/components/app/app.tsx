import { Toaster } from '@swoosh/ui'
import { Providers } from '../../providers'
import type { AppProps } from '../../types'

export function App({ client, router }: AppProps) {
  return (
    <>
      <Providers client={client} router={router} />
      <Toaster />
    </>
  )
}
