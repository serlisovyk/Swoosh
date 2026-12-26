import Image from 'next/image'
import { SOCIAL_NETWORKS } from '../../../constants'
import styles from './footer-social.module.css'

export function FooterSocial() {
  return (
    <ul className={styles.networks}>
      {SOCIAL_NETWORKS.map(({ name, href, icon }) => (
        <li key={href}>
          <a href={href} className={styles.network}>
            <Image src={icon} alt={name} width={20} height={20} />
          </a>
        </li>
      ))}
    </ul>
  )
}
