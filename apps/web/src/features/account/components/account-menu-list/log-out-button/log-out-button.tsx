'use client'

import { Icon } from '@swoosh/ui'
import { useLogOutMutation } from '../../../queries'
import type { LogOutButtonProps } from '../../../types'

export function LogOutButton({ className, onClick }: LogOutButtonProps) {
  const { logOut, isLoggingOut } = useLogOutMutation()

  function handleClick() {
    onClick?.()
    void logOut()
  }

  return (
    <button
      type="button"
      className={className}
      disabled={isLoggingOut}
      onClick={handleClick}
    >
      <Icon name="log-out" />
      Log out
    </button>
  )
}
