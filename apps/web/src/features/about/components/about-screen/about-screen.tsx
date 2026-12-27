import Image from 'next/image'
import { SHOP_NAME } from '@swoosh/shared'
import { Heading } from '@swoosh/ui'
import { Advantages } from '@/features/home'
import { PageBreadcrumbs } from '@/shared/components'
import { HOME_LINK } from '@/shared/constants'
import { AboutOffer } from './about-offer'
import { AboutStory } from './about-story'
import styles from './about-screen.module.css'

export function AboutScreen() {
  return (
    <div className={styles.screen}>
      <div className={styles.content}>
        <PageBreadcrumbs links={[HOME_LINK]} current="About us" />
        <Heading level={1} isUppercase>
          <span>Online store</span>{' '}
          <span className={styles.line}>{SHOP_NAME}</span>
        </Heading>
        <p className={styles.intro}>
          Welcome to <strong>{SHOP_NAME}</strong>, an online sneaker shop. We
          sell original pairs, bring them to your door by courier or keep them
          for you to pick up in one of our shops for free.
        </p>
      </div>
      <Image
        className={styles.photo}
        src="/about/sneakers-in-the-city.webp"
        alt="Silver running sneakers on the feet of a person in a city street"
        width={1500}
        height={510}
        sizes="(width >= 1500px) 1500px, 100vw"
        loading="eager"
        fetchPriority="high"
      />
      <div className={styles.content}>
        <AboutStory />
        <Advantages />
      </div>
      <AboutOffer />
    </div>
  )
}
