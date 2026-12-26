import { useRouter } from 'next/navigation'
import { useLayoutEffect, useRef } from 'react'
import { useApolloClient } from '@apollo/client/react'
import { endSession } from '@/shared/apollo'
import { ROUTES } from '@/shared/config'
import type { DeleteAccountInput } from '@/shared/graphql/generated'
import { useOpen } from '@/shared/hooks'
import { useDeleteAccountMutation } from '../queries'

export function useAccountDeletion() {
  const { deleteAccount, isDeleted } = useDeleteAccountMutation()
  const { isOpen, open, close } = useOpen()
  const router = useRouter()
  const client = useApolloClient()
  const answerRef = useRef<(isConfirmed: boolean) => void>(null)

  useLayoutEffect(() => {
    if (!isDeleted) return

    return () => void endSession(client)
  }, [isDeleted, client])

  function askToConfirm() {
    open()

    return new Promise<boolean>((resolve) => {
      answerRef.current = resolve
    })
  }

  function answer(isConfirmed: boolean) {
    close()
    answerRef.current?.(isConfirmed)
  }

  async function sendPassword(values: DeleteAccountInput) {
    const isConfirmed = await askToConfirm()

    if (!isConfirmed) return

    const failure = await deleteAccount(values)

    if (failure) return failure

    router.replace(ROUTES.HOME)
  }

  return { isAsking: isOpen, sendPassword, answer }
}
