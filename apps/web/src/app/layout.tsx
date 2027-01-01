import type { Metadata, Viewport } from 'next'
import { SHOP_NAME } from '@swoosh/shared'
import { Toaster } from '@swoosh/ui'
import '@swoosh/ui/fonts.css'
import '@swoosh/ui/tokens.css'
import { CartIconLink } from '@/features/cart'
import { CategoriesMenu } from '@/features/categories'
import { FooterContacts } from '@/features/contacts'
import { NewsletterForm } from '@/features/newsletter'
import { ApolloProvider } from '@/shared/apollo'
import { readSiteEnv } from '@/shared/config'
import {
  DEFAULT_LINK_IMAGE,
  SHOP_DESCRIPTION,
  THEME_COLOR,
} from '@/shared/constants'
import { PageShell } from '@/shared/layout'
import { SessionProvider } from '@/shared/session/providers'
import './globals.css'

export const metadata: Metadata = {
  metadataBase: new URL(readSiteEnv().webUrl),
  title: { default: SHOP_NAME, template: `%s | ${SHOP_NAME}` },
  description: SHOP_DESCRIPTION,
  openGraph: {
    siteName: SHOP_NAME,
    type: 'website',
    images: [DEFAULT_LINK_IMAGE],
  },
}

export const viewport: Viewport = { themeColor: THEME_COLOR }

export default function RootLayout({ children }: LayoutProps<'/'>) {
  return (
    <html lang="en">
      <body>
        <ApolloProvider>
          <SessionProvider>
            <PageShell
              catalogMenu={<CategoriesMenu />}
              cartLink={<CartIconLink />}
              contacts={<FooterContacts />}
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
