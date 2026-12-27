import Image from 'next/image'
import Link from 'next/link'
import { ButtonLink, Heading, Icon } from '@swoosh/ui'
import { SEASON_BANNER } from '../../constants'
import styles from './season-banner.module.css'

export function SeasonBanner() {
  const { title, text, label, href, note, picture } = SEASON_BANNER

  const [firstLine, secondLine] = title

  return (
    <section className={styles.banner}>
      <Heading level={2} className={styles.title}>
        <span className={styles.line}>{firstLine}</span>{' '}
        <span className={styles.lead}>{secondLine}</span>
      </Heading>
      <p className={styles.text}>{text}</p>
      <ButtonLink
        as={Link}
        href={href}
        variant="orange"
        icon="arrow-right"
        className={styles.button}
      >
        {label}
      </ButtonLink>
      <Image
        className={styles.picture}
        src={picture}
        alt=""
        aria-hidden
        width={812}
        height={529}
        sizes="(width >= 1200px) 600px, (width >= 768px) 50vw, 100vw"
      />
      <p className={styles.note}>
        <Icon name="plus" />
        <span>{note}</span>
      </p>
    </section>
  )
}
