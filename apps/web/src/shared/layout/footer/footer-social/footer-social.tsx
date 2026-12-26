import Image from 'next/image'
import styles from './footer-social.module.css'

export function FooterSocial() {
  const networks = [
    {
      name: 'Instagram',
      href: 'https://www.instagram.com/',
      icon: '/social/instagram.svg',
    },
    {
      name: 'Facebook',
      href: 'https://www.facebook.com/',
      icon: '/social/facebook.svg',
    },
    {
      name: 'Twitter',
      href: 'https://twitter.com/',
      icon: '/social/twitter.svg',
    },
  ]

  return (
    <ul className={styles.networks}>
      {networks.map(({ name, href, icon }) => (
        <li key={href}>
          <a href={href} className={styles.network}>
            <Image src={icon} alt={name} width={20} height={20} />
          </a>
        </li>
      ))}
    </ul>
  )
}
