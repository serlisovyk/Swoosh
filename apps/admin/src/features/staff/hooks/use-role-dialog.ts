import { useState } from 'react'
import { useOpen } from '@swoosh/ui'
import type { UserRole } from '@/shared/graphql/generated'
import type { RoleTarget, StaffAccount } from '../types'

export function useRoleDialog() {
  const { isOpen, open, close } = useOpen()

  const [target, setTarget] = useState<RoleTarget>()

  function show(account: StaffAccount, role: UserRole = account.role) {
    setTarget({ account, role })
    open()
  }

  return { isOpen, target, show, close }
}
