import type { Metadata } from 'next'
import { SHOP_NAME } from '@swoosh/shared'
import './globals.css'

export const metadata: Metadata = {
  title: SHOP_NAME,
  icons: { icon: 'data:,' },
}

export default function RootLayout({ children }: LayoutProps<'/'>) {
  return (
    <html lang="ru">
      <body>{children}</body>
    </html>
  )
}
