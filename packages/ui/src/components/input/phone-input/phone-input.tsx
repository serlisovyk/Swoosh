'use client'

import type { ChangeEvent } from 'react'
import { cleanPhoneInput, removePhoneSeparators } from '@ui/utils'
import type { PhoneInputProps } from '@ui/types'
import { Input } from '../input'

export function PhoneInput({
  defaultValue,
  onChange,
  ...inputProps
}: PhoneInputProps) {
  const defaultPhone =
    typeof defaultValue === 'string'
      ? removePhoneSeparators(defaultValue)
      : defaultValue

  const handleChange = (event: ChangeEvent<HTMLInputElement>) => {
    cleanPhoneInput(event.currentTarget)
    onChange?.(event)
  }

  return (
    <Input
      autoComplete="tel"
      {...inputProps}
      type="tel"
      defaultValue={defaultPhone}
      onChange={handleChange}
    />
  )
}
