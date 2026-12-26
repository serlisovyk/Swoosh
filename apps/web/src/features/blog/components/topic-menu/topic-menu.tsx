import { Accordion, Heading } from '@swoosh/ui'
import { TOPICS_SECTION } from '../../constants'
import type { TopicMenuProps } from '../../types'
import { TopicList } from './topic-list'
import styles from './topic-menu.module.css'

export function TopicMenu({ links, className }: TopicMenuProps) {
  const chosen = links.find(({ isCurrent }) => isCurrent)

  return (
    <div className={className}>
      <Accordion
        key={chosen?.href}
        className={styles.drop}
        items={[{ ...TOPICS_SECTION, content: <TopicList links={links} /> }]}
      />
      <nav aria-label={TOPICS_SECTION.title} className={styles.panel}>
        <Heading level={2} className={styles.title}>
          {TOPICS_SECTION.title}
        </Heading>
        <TopicList links={links} />
      </nav>
    </div>
  )
}
