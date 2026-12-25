'use client'

import { useState } from 'react'
import { IconButton } from '@ui/components/icon-button'
import type { PasswordInputProps } from '@ui/types'
import { Input } from '../input'
import styles from './password-input.module.css'

export function PasswordInput(inputProps: PasswordInputProps) {
  const [isShown, setIsShown] = useState(false)

  const handleToggle = () => setIsShown(!isShown)

  return (
    <Input
      spellCheck={false}
      autoCapitalize="none"
      {...inputProps}
      type={isShown ? 'text' : 'password'}
      action={
        <IconButton
          icon={isShown ? 'eye-off' : 'eye'}
          aria-label="Show password"
          aria-pressed={isShown}
          className={styles.toggle}
          disabled={inputProps.disabled}
          onClick={handleToggle}
        />
      }
    />
  )
}
