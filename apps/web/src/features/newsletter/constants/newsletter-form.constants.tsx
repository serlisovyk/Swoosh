import { FIELD_TYPE, type FormItem } from '@swoosh/forms'
import { checkReplyEmail } from '@/shared/forms'
import type { NewsletterSubscriptionInput } from '@/shared/graphql/generated'
import { NewsletterConsent } from '../components/newsletter-consent'
import styles from '../styles/newsletter-form.module.css'

export const NEWSLETTER_FIELDS: FormItem<NewsletterSubscriptionInput>[] = [
  {
    type: FIELD_TYPE.EMAIL,
    name: 'email',
    label: 'Email',
    placeholder: 'Email',
    variant: 'dark',
    autoComplete: 'email',
    required: true,
    check: checkReplyEmail,
    className: styles.field,
  },
  { type: FIELD_TYPE.SUBMIT, key: 'submit' },
  { type: FIELD_TYPE.CONTENT, key: 'consent', content: <NewsletterConsent /> },
]
