import { useMutation } from '@apollo/client/react'
import { CancelStaffInvitationDocument } from '@/shared/graphql/generated'

export function useCancelStaffInvitationMutation() {
  const [sendCancellation, { loading }] = useMutation(
    CancelStaffInvitationDocument,
  )

  async function cancelStaffInvitation(id: string) {
    await sendCancellation({ variables: { id } })
  }

  return { cancelStaffInvitation, isCancelling: loading }
}
