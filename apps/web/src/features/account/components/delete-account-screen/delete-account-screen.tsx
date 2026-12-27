import { Heading } from '@swoosh/ui'
import { DELETED_DATA } from '../../constants'
import { DeleteAccountForm } from './delete-account-form'
import formStyles from '../../styles/form.module.css'
import styles from './delete-account-screen.module.css'
import headingStyles from '@/shared/styles/section-heading.module.css'

export function DeleteAccountScreen() {
  return (
    <div className={formStyles.screen}>
      <Heading level={2} className={headingStyles.sectionHeading}>
        Delete account
      </Heading>
      <div className={formStyles.panel}>
        <p className={formStyles.text}>This cannot be undone.</p>
        <dl className={styles.consequences}>
          <div>
            <dt className={styles.term}>Will be deleted</dt>
            {DELETED_DATA.map((item) => (
              <dd key={item} className={styles.value}>
                {item}
              </dd>
            ))}
          </div>
          <div>
            <dt className={styles.term}>Will stay</dt>
            <dd className={styles.value}>
              Your orders. The link in the order email still opens them.
            </dd>
          </div>
        </dl>
        <DeleteAccountForm />
      </div>
    </div>
  )
}
