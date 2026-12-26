import { Heading } from '@swoosh/ui'
import { EmailChangeForm } from './email-change-form'
import { ProfilePanel } from './profile-panel'
import styles from '../../styles/form.module.css'

export function ProfileScreen() {
  return (
    <div className={styles.screen}>
      <Heading level={2}>Edit profile</Heading>
      <ProfilePanel />
      <Heading level={2}>Change email</Heading>
      <div className={styles.panel}>
        <EmailChangeForm />
      </div>
    </div>
  )
}
