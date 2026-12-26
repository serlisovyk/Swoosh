import type { ReactNode } from 'react'
import { FIELD_TYPE, type FormItem } from '@swoosh/forms'
import { REVIEW_FORM_FIELDS } from '../../constants'
import type { ReviewValues } from '../../types'

export function createReviewFields(
  photoPicker: ReactNode,
): FormItem<ReviewValues>[] {
  return [
    ...REVIEW_FORM_FIELDS,
    { type: FIELD_TYPE.CONTENT, key: 'photos', content: photoPicker },
  ]
}
