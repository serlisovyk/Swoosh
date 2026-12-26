import Image from 'next/image'
import Link from 'next/link'
import { SHOP_EMAIL, SHOP_NAME, SHOP_PHONE } from '@swoosh/shared'
import { ROUTES } from '@/shared/config'
import { longText } from '@/shared/styles'
import styles from './about-offer.module.css'

export function AboutOffer() {
  return (
    <div className={styles.offer}>
      <div className={styles.text}>
        <div className={longText.text}>
          <section>
            <p>
              Sneakers go everywhere with you, so the pair has to be right. Look
              through the photos, read what buyers say in their reviews and
              choose the color and the size that suit you.
            </p>
            <p>
              Looking for a model that is not in the catalog? Send a request
              with the <Link href={ROUTES.CUSTOM_ORDER}>custom order form</Link>
              , and a manager will get in touch with you.
            </p>
            <p>
              If you have a question about a pair or an order, write to us at{' '}
              <a href={`mailto:${SHOP_EMAIL}`}>{SHOP_EMAIL}</a> or call{' '}
              <a href={`tel:${SHOP_PHONE}`}>{SHOP_PHONE}</a>.
            </p>
            <p>
              <strong>Thank you for choosing {SHOP_NAME}.</strong>
            </p>
          </section>
        </div>
      </div>
      <Image
        className={styles.picture}
        src="/hero/new-arrivals.webp"
        alt="A hand holding a red, white and black high-top sneaker"
        width={812}
        height={600}
        sizes="(width >= 768px) 50vw, 100vw"
      />
    </div>
  )
}
