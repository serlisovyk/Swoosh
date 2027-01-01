import Image from 'next/image'
import Link from 'next/link'
import { SHOP_NAME } from '@swoosh/shared'
import { WriteToUs } from '@/features/contacts'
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
              If you have a question about a pair or an order,{' '}
              <WriteToUs hasPhone />.
            </p>
            <p>
              <strong>Thank you for choosing {SHOP_NAME}.</strong>
            </p>
          </section>
        </div>
      </div>
      <Image
        className={styles.picture}
        src="/home/in-hand.webp"
        alt="A hand holding a red, white and black high-top sneaker"
        width={812}
        height={600}
        sizes="(width >= 768px) 50vw, 100vw"
      />
    </div>
  )
}
