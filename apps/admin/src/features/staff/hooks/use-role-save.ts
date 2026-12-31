import { flushSync } from 'react-dom'
import { API_FAILURE_CODE } from '@swoosh/shared'
import { toast } from '@swoosh/ui'
import { toApiFailure } from '@/shared/apollo'
import { UserRole } from '@/shared/graphql/generated'
import { focusNeighbour } from '@/shared/list'
import { useChangeUserRoleMutation } from '../queries'
import {
  toRoleButtonId,
  toConflictText,
  toDoneText,
  toPersonName,
} from '../utils'
import { STAFF_RESULTS_ID } from '../constants'
import type { RoleSaveParts, RoleValues } from '../types'

export function useRoleSave({ account, rows, reload, onSaved }: RoleSaveParts) {
  const { changeUserRole, isChangingRole } = useChangeUserRoleMutation()

  async function save({ role }: RoleValues) {
    try {
      await changeUserRole({ userId: account.id, role })
    } catch (error) {
      const failure = toApiFailure(error)

      if (failure.code === API_FAILURE_CODE.NOT_FOUND) await reload()

      if (failure.code !== API_FAILURE_CODE.CONFLICT) return failure

      return { ...failure, message: toConflictText(account.role) }
    }

    await reload()
    toast.success(toDoneText(toPersonName(account), role))
    flushSync(onSaved)

    const hasLeft = account.role !== UserRole.USER && role === UserRole.USER

    if (hasLeft) {
      focusNeighbour(rows, account.id, toRoleButtonId, STAFF_RESULTS_ID)
    }
  }

  return { save, isSaving: isChangingRole }
}
