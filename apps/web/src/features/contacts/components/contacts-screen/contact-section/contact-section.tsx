import { Heading } from '@swoosh/ui'
import { ContactPanel } from '../../contact-panel'
import styles from './contact-section.module.css'

export function ContactSection() {
  return (
    <section className={styles.section}>
      <div className={styles.content}>
        <div className={styles.intro}>
          <Heading level={2}>Have a question? Write to us!</Heading>
          <p>We will be glad to answer it.</p>
        </div>
        <ContactPanel />
      </div>
    </section>
  )
}
