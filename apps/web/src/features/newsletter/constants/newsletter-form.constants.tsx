import { FIELD_TYPE, type FormItem } from '@swoosh/forms'
import { checkReplyEmail } from '@/shared/forms'
import type { NewsletterSubscriptionInput } from '@/shared/graphql/generated'
import { NewsletterConsent } from '../components/newsletter-consent'
import cardStyles from '../styles/newsletter-card-form.module.css'
import styles from '../styles/newsletter-form.module.css'

const EMAIL_FIELD = {
  type: FIELD_TYPE.EMAIL,
  name: 'email',
  label: 'Email',
  autoComplete: 'email',
  required: true,
  check: checkReplyEmail,
} as const

const SUBMIT_ITEM = { type: FIELD_TYPE.SUBMIT, key: 'submit' } as const

const FOOTER_FIELDS: FormItem<NewsletterSubscriptionInput>[] = [
  {
    ...EMAIL_FIELD,
    placeholder: 'Email',
    variant: 'dark',
    className: styles.field,
  },
  SUBMIT_ITEM,
  {
    type: FIELD_TYPE.CONTENT,
    key: 'consent',
    content: <NewsletterConsent className={styles.consent} />,
  },
]

const CARD_FIELDS: FormItem<NewsletterSubscriptionInput>[] = [
  { ...EMAIL_FIELD, variant: 'line' },
  SUBMIT_ITEM,
  {
    type: FIELD_TYPE.CONTENT,
    key: 'consent',
    content: <NewsletterConsent className={cardStyles.consent} />,
  },
]

export const NEWSLETTER_LOOKS = {
  DARK: {
    fields: FOOTER_FIELDS,
    className: styles.form,
    submitClassName: styles.button,
  },
  LIGHT: {
    fields: CARD_FIELDS,
    className: cardStyles.form,
    submitClassName: undefined,
  },
}
