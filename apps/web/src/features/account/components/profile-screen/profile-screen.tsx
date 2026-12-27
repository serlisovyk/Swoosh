import { Heading } from '@swoosh/ui'
import { EmailChangeForm } from './email-change-form'
import { ProfilePanel } from './profile-panel'
import styles from '../../styles/form.module.css'
import headingStyles from '@/shared/styles/section-heading.module.css'

export function ProfileScreen() {
  return (
    <div className={styles.screen}>
      <Heading level={2} className={headingStyles.sectionHeading}>
        Edit profile
      </Heading>
      <ProfilePanel />
      <Heading level={2} className={headingStyles.sectionHeading}>
        Change email
      </Heading>
      <div className={styles.panel}>
        <EmailChangeForm />
      </div>
    </div>
  )
}
