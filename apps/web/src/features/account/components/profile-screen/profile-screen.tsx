import { Heading } from '@swoosh/ui'
import { ProfilePanel } from './profile-panel'
import styles from '../../styles/form.module.css'

export function ProfileScreen() {
  return (
    <div className={styles.screen}>
      <Heading level={2}>Edit profile</Heading>
      <ProfilePanel />
    </div>
  )
}
