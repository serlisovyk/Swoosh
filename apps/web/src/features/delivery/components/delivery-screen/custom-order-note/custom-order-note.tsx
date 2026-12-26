import Link from 'next/link'
import { Heading } from '@swoosh/ui'
import { ROUTES } from '@/shared/config'
import { longText } from '@/shared/styles'

export function CustomOrderNote() {
  return (
    <div className={longText.text}>
      <section className={longText.note}>
        <Heading level={2}>Custom order</Heading>
        <p>
          Looking for a pair that is not in the catalog? Send a request with the{' '}
          <Link href={ROUTES.CUSTOM_ORDER}>custom order form</Link>: leave your
          name, phone and email, and tell us about the pair. A manager gets in
          touch with you to agree on the price and the payment.
        </p>
      </section>
    </div>
  )
}
