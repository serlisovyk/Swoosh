import { useState } from 'react'
import { flushSync } from 'react-dom'
import { toast } from '@swoosh/ui'
import { toApiFailure } from '@/shared/apollo'
import type { UserRole } from '@/shared/graphql/generated'
import { useFindAccountQuery } from '../queries'
import { toAccountEmail } from '../utils'
import { GONE_ACCOUNT_MESSAGE } from '../constants'
import type { TakenAccountParts } from '../types'

export function useTakenAccount({ onClose, onFound }: TakenAccountParts) {
  const { findAccount } = useFindAccountQuery()

  const [isSearching, setIsSearching] = useState(false)

  async function showAccount(email: string, role: UserRole) {
    setIsSearching(true)

    try {
      const account = await findAccount(toAccountEmail(email))

      if (!account) {
        toast.error(GONE_ACCOUNT_MESSAGE)

        return
      }

      flushSync(onClose)
      onFound(account, role)
    } catch (error) {
      toast.error(toApiFailure(error).message)
    } finally {
      setIsSearching(false)
    }
  }

  return { showAccount, isSearching }
}
