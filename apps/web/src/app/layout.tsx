import type { Metadata } from 'next'
import { IBM_Plex_Sans } from 'next/font/google'
import { SHOP_NAME } from '@swoosh/shared'
import '@swoosh/ui/tokens.css'
import './globals.css'

const ibmPlexSans = IBM_Plex_Sans({
  subsets: ['cyrillic', 'latin'],
  variable: '--font-ibm-plex-sans',
})

export const metadata: Metadata = {
  title: SHOP_NAME,
  icons: { icon: 'data:,' },
}

export default function RootLayout({ children }: LayoutProps<'/'>) {
  return (
    <html lang="ru" className={ibmPlexSans.variable}>
      <body>{children}</body>
    </html>
  )
}
