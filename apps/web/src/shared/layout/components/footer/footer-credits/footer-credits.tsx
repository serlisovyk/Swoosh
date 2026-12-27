import Image from 'next/image'
import styles from './footer-credits.module.css'

export function FooterCredits() {
  return (
    <div className={styles.credits}>
      <div className={styles.author}>
        <span>Serhii Lisovyk · 2026</span>
        <a
          href="https://github.com/serlisovyk/Swoosh"
          className={styles.source}
        >
          <Image
            src="/social/github.svg"
            alt="Source code on GitHub"
            width={20}
            height={20}
          />
        </a>
      </div>
      <p className={styles.demo}>
        This is a demo project, not a real shop. Orders are not delivered and no
        money is taken.
      </p>
    </div>
  )
}
