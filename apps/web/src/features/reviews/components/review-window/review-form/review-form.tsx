'use client'

import { Form } from '@swoosh/forms'
import { createReviewFields, toReviewValues } from '../../../utils'
import type { ReviewFormProps } from '../../../types'
import styles from '../../../styles/review-form.module.css'

export function ReviewForm({ review, photoPicker, onSubmit }: ReviewFormProps) {
  const fields = createReviewFields(photoPicker)

  return (
    <Form
      aria-label="Review"
      className={styles.form}
      fields={fields}
      defaultValues={review && toReviewValues(review)}
      submitLabel={review ? 'Save changes' : 'Leave a review'}
      submitIcon="arrow-right"
      submitClassName={styles.submit}
      onSubmit={onSubmit}
    />
  )
}
