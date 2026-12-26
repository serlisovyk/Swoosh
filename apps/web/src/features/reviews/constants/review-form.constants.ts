import { FIELD_TYPE, type FormItem } from '@swoosh/forms'
import { REVIEW_TEXT_MAX_LENGTH } from '@swoosh/shared'
import { checkReviewText } from '../validation'
import type { ReviewValues } from '../types'
import styles from '../styles/review-form.module.css'

export const REVIEW_FORM_FIELDS: FormItem<ReviewValues>[] = [
  {
    type: FIELD_TYPE.RATING,
    name: 'rating',
    label: 'Your rating',
    required: true,
    className: styles.rating,
  },
  {
    type: FIELD_TYPE.TEXTAREA,
    name: 'text',
    label: 'Review',
    placeholder: 'Text',
    rows: 4,
    required: true,
    check: checkReviewText,
    messages: {
      REQUIRED: 'Write your review.',
      TOO_LONG: `A review has up to ${REVIEW_TEXT_MAX_LENGTH} characters.`,
    },
  },
]
