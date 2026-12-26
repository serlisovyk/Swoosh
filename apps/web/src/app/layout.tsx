import type { Metadata } from 'next'
import { SHOP_NAME } from '@swoosh/shared'
import '@swoosh/ui/fonts.css'
import '@swoosh/ui/tokens.css'
import { CategoriesMenu } from '@/features/categories'
import { ApolloProvider } from '@/shared/apollo'
import { PageShell } from '@/shared/layout'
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
          <PageShell catalogMenu={<CategoriesMenu />}>{children}</PageShell>
        </ApolloProvider>
      </body>
    </html>
  )
}
