import Image from 'next/image'
import { SOCIAL_NETWORKS } from '@/shared/layout'
import styles from './social-networks.module.css'

export function SocialNetworks() {
  return (
    <div className={styles.social}>
      <span>We are on social media:</span>
      <ul className={styles.networks}>
        {SOCIAL_NETWORKS.map(({ name, href, icon }) => (
          <li key={href}>
            <a href={href} className={styles.network}>
              <Image
                className={styles.icon}
                src={icon}
                alt={name}
                width={20}
                height={20}
              />
            </a>
          </li>
        ))}
      </ul>
    </div>
  )
}
