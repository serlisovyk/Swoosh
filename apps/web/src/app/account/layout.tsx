import { AccountLayout } from '@/features/account'

export default function Layout({ children }: LayoutProps<'/account'>) {
  return <AccountLayout>{children}</AccountLayout>
}
