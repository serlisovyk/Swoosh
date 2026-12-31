import { useMutation } from '@apollo/client/react'
import { toApiFailure } from '@/shared/apollo'
import {
  AcceptStaffInvitationDocument,
  type AcceptStaffInvitationInput,
} from '@/shared/graphql/generated'
import { leaveGuestView } from '@/shared/session'

export function useAcceptInvitationMutation() {
  const [sendAcceptance, { client }] = useMutation(
    AcceptStaffInvitationDocument,
  )

  async function acceptInvitation(input: AcceptStaffInvitationInput) {
    try {
      await sendAcceptance({ variables: { input } })
    } catch (error) {
      return toApiFailure(error)
    }

    await leaveGuestView(client)
  }

  return { acceptInvitation }
}
