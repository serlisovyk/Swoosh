'use client'

import type { FieldValues } from 'react-hook-form'
import { joinClassNames } from '@swoosh/ui'
import { useFormSubmit } from '../../hooks'
import { hasSubmitItem } from '../../utils'
import { FORM_END_ITEM } from '../../constants'
import type { FormProps } from '../../types'
import { FormItemView } from './form-item-view'
import styles from './form.module.css'

export function Form<Values extends FieldValues>(props: FormProps<Values>) {
  const { fields, className, 'aria-label': ariaLabel } = props

  const { formRef, parts, submit } = useFormSubmit(props)

  const hasSubmit = hasSubmitItem(fields)

  const items = hasSubmit ? fields : [...fields, FORM_END_ITEM]

  return (
    <form
      ref={formRef}
      method="post"
      className={joinClassNames(styles.form, className)}
      aria-label={ariaLabel}
      onSubmit={submit}
      noValidate
    >
      {items.map((item) => (
        <FormItemView
          key={'key' in item ? item.key : item.name}
          item={item}
          form={parts}
        />
      ))}
    </form>
  )
}
