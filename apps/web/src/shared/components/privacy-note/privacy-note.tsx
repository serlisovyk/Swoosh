import Link from 'next/link'
import { ROUTES } from '../../config'
import styles from './privacy-note.module.css'

export function PrivacyNote() {
  return (
    <p className={styles.note}>
      By pressing “Send” you agree to the{' '}
      <Link href={ROUTES.PRIVACY}>privacy policy</Link>
    </p>
  )
}
