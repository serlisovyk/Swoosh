import Link from 'next/link'
import { ROUTES } from '../../config'

export function ConsentLabel() {
  return (
    <>
      I agree to the processing of my personal data as the{' '}
      <Link href={ROUTES.PRIVACY}>privacy policy</Link> describes
    </>
  )
}
