import { useMutation } from '@apollo/client/react'
import { useNavigate } from 'react-router'
import { toast } from '@swoosh/ui'
import { toApiFailure } from '@/shared/apollo'
import { ROUTES } from '@/shared/config'
import { LogOutDocument } from '@/shared/graphql/generated'
import { confirmLeave } from '@/shared/unsaved-work'

export function useLogOutMutation() {
  const navigate = useNavigate()

  const [sendLogOut, { client, loading }] = useMutation(LogOutDocument)

  async function logOut() {
    const isConfirmed = await confirmLeave(ROUTES.SIGN_IN)

    if (!isConfirmed) return

    try {
      await sendLogOut()
    } catch (error) {
      toast.error(toApiFailure(error).message)

      return
    }

    await client.clearStore()
    await navigate(ROUTES.SIGN_IN)
  }

  return { logOut, isLoggingOut: loading }
}
