import type { Metadata } from 'next'
import { SHOP_NAME } from '@swoosh/shared'
import { Toaster } from '@swoosh/ui'
import '@swoosh/ui/fonts.css'
import '@swoosh/ui/tokens.css'
import { CartIconLink } from '@/features/cart'
import { CategoriesMenu } from '@/features/categories'
import { ApolloProvider } from '@/shared/apollo'
import { PageShell } from '@/shared/layout'
import { SessionProvider } from '@/shared/session'
import './globals.css'

export const metadata: Metadata = {
  title: SHOP_NAME,
  icons: { icon: 'data:,' },
}

export default function RootLayout({ children }: LayoutProps<'/'>) {
  return (
    <html lang="en">
      <body>
        <ApolloProvider>
          <SessionProvider>
            <PageShell
              catalogMenu={<CategoriesMenu />}
              cartLink={<CartIconLink />}
            >
              {children}
            </PageShell>
          </SessionProvider>
          <Toaster />
        </ApolloProvider>
      </body>
    </html>
  )
}
