import Image from 'next/image'
import { Icon } from '@swoosh/ui'
import { MAP_SEARCH_URL } from '../../../constants'
import type { ShopProps } from '../../../types'
import styles from './shop-map.module.css'

export function ShopMap({ shop }: ShopProps) {
  const { name, address } = shop

  const href = `${MAP_SEARCH_URL}&query=${encodeURIComponent(address)}`

  return (
    <a
      className={styles.map}
      href={href}
      target="_blank"
      rel="noreferrer"
      aria-label={`Open ${name} on the map, ${address}`}
    >
      <Image
        className={styles.picture}
        src="/contacts/map.svg"
        alt="Street map"
        width={900}
        height={508}
        loading="eager"
        fetchPriority="high"
      />
      <span className={styles.marker}>
        <span className={styles.pin}>
          <Icon name="map-pin" />
        </span>
        <span className={styles.address}>{address}</span>
      </span>
    </a>
  )
}
