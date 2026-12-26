import { Accordion, Heading } from '@swoosh/ui'
import { FooterLinks } from '../footer-links'
import { FOOTER_COLUMNS } from '../../../constants'
import styles from './footer-navigation.module.css'

export function FooterNavigation() {
  const sections = FOOTER_COLUMNS.map(({ id, title, links }) => ({
    id,
    title,
    content: <FooterLinks links={links} />,
  }))

  return (
    <nav aria-label="Footer" className={styles.navigation}>
      <Accordion
        items={sections}
        variant="centered"
        className={styles.sections}
      />
      <div className={styles.columns}>
        {FOOTER_COLUMNS.map(({ id, title, links }) => (
          <div key={id}>
            <Heading level={2} className={styles.title}>
              {title}
            </Heading>
            <FooterLinks links={links} />
          </div>
        ))}
      </div>
    </nav>
  )
}
