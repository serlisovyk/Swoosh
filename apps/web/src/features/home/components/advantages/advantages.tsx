import { Heading, Icon } from '@swoosh/ui'
import { ADVANTAGES } from '../../constants'
import styles from './advantages.module.css'

export function Advantages() {
  return (
    <ul className={styles.list}>
      {ADVANTAGES.map(({ icon, title, text }) => (
        <li key={title} className={styles.item}>
          <span className={styles.icon}>
            <Icon name={icon} />
          </span>
          <Heading level={2} className={styles.title}>
            {title}
          </Heading>
          <p className={styles.text}>{text}</p>
        </li>
      ))}
    </ul>
  )
}
