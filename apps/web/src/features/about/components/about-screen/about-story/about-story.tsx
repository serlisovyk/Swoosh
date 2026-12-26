import { Heading } from '@swoosh/ui'
import { longText } from '@/shared/styles'
import styles from './about-story.module.css'

export function AboutStory() {
  return (
    <div className={longText.text}>
      <section>
        <Heading level={2}>Sneakers you can trust</Heading>
        <div className={styles.columns}>
          <p>
            Every pair in our catalog is an original: no replicas and no copies.
            There are models for men, women and kids, for running and for every
            day, and each of them shows which sizes are left in each color, so
            you know what you can get before you order.
          </p>
          <p>
            Buying is meant to be simple. Choose your size, put the pair in the
            cart and pick how to get it: a courier or one of our shops. Pay
            online by card when you order, or by card or cash when you receive
            the pair. You do not need an account to order.
          </p>
        </div>
      </section>
    </div>
  )
}
