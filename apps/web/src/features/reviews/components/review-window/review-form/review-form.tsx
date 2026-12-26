'use client'

import { Form } from '@swoosh/forms'
import { toReviewValues } from '../../../utils'
import { REVIEW_FORM_FIELDS } from '../../../constants'
import type { ReviewFormProps } from '../../../types'
import styles from '../../../styles/review-form.module.css'

export function ReviewForm({ review, onSubmit }: ReviewFormProps) {
  return (
    <Form
      aria-label="Review"
      className={styles.form}
      fields={REVIEW_FORM_FIELDS}
      defaultValues={review && toReviewValues(review)}
      submitLabel={review ? 'Save changes' : 'Leave a review'}
      submitIcon="arrow-right"
      submitClassName={styles.submit}
      onSubmit={onSubmit}
    />
  )
}
