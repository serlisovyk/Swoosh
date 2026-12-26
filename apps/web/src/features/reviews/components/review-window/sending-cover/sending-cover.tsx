import { Spinner } from '@swoosh/ui'
import type { SendingCoverProps } from '../../../types'
import styles from './sending-cover.module.css'

export function SendingCover({ message }: SendingCoverProps) {
  return (
    <div ref={(cover) => cover?.focus()} className={styles.cover} tabIndex={-1}>
      <Spinner />
      <output className={styles.message}>{message}</output>
    </div>
  )
}
