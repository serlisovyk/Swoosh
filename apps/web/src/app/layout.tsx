import type { Metadata } from 'next'
import { SHOP_NAME } from '@swoosh/shared'
import { Toaster } from '@swoosh/ui'
import '@swoosh/ui/fonts.css'
import '@swoosh/ui/tokens.css'
import { CartIconLink } from '@/features/cart'
import { CategoriesMenu } from '@/features/categories'
import { NewsletterForm } from '@/features/newsletter'
import { ApolloProvider } from '@/shared/apollo'
import { PageShell } from '@/shared/layout'
import { SessionProvider } from '@/shared/session/providers'
import './globals.css'

export const metadata: Metadata = {
  title: SHOP_NAME,
  description:
    'An online sneaker shop: original pairs, by courier or free to pick up in one of our shops.',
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
              newsletterForm={<NewsletterForm />}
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
