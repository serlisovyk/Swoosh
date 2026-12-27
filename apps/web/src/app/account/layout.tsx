import { AccountLayout } from '@/features/account'
import { HIDDEN_PAGE_METADATA } from '@/shared/config'

export const metadata = HIDDEN_PAGE_METADATA

export default function Layout({ children }: LayoutProps<'/account'>) {
  return <AccountLayout>{children}</AccountLayout>
}
