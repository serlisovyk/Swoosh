import type { Metadata } from 'next'
import { SHOP_NAME } from '@swoosh/shared'
import '@swoosh/ui/fonts.css'
import '@swoosh/ui/tokens.css'
import './globals.css'

export const metadata: Metadata = {
  title: SHOP_NAME,
  icons: { icon: 'data:,' },
}

export default function RootLayout({ children }: LayoutProps<'/'>) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  )
}
