import Image from 'next/image'
import Link from 'next/link'
import { ButtonLink, Heading } from '@swoosh/ui'
import { HERO_PICTURE_SIZE } from '../../../constants'
import type { HeroSlideProps } from '../../../types'
import styles from './hero-slide.module.css'

export function HeroSlide({ slide, isFirst }: HeroSlideProps) {
  const [firstLine, secondLine] = slide.title

  return (
    <div className={styles.slide}>
      <Heading level={2} className={styles.title}>
        <span className={styles.lead}>{firstLine}</span>{' '}
        <span className={styles.line}>{secondLine}</span>
      </Heading>
      <div className={styles.picture}>
        <span className={styles.word} aria-hidden>
          SWOOSH
        </span>
        <Image
          {...HERO_PICTURE_SIZE}
          className={styles.image}
          src={slide.picture}
          alt=""
          aria-hidden
          sizes="(width >= 1200px) 812px, (width >= 768px) 50vw, 100vw"
          loading={isFirst ? 'eager' : 'lazy'}
          fetchPriority={isFirst ? 'high' : 'auto'}
        />
      </div>
      <p className={styles.text}>{slide.text}</p>
      <ButtonLink
        as={Link}
        href={slide.href}
        icon="arrow-right"
        className={styles.button}
      >
        {slide.label}
      </ButtonLink>
    </div>
  )
}
