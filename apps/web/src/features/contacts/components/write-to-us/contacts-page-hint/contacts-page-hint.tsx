import Link from 'next/link'
import { ROUTES } from '@/shared/config'

export function ContactsPageHint() {
  return (
    <>
      write to us from the <Link href={ROUTES.CONTACTS}>contacts page</Link>
    </>
  )
}
