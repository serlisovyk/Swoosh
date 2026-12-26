'use client'

import { useWatch, type FieldValues } from 'react-hook-form'
import type { ComputedContentProps } from '../../../types'

export function ComputedContent<Values extends FieldValues>({
  content,
  control,
}: ComputedContentProps<Values>) {
  const values = useWatch({ control })

  return content(values)
}
