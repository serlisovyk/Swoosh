import { useMutation } from '@apollo/client/react'
import { ResendStaffInvitationDocument } from '@/shared/graphql/generated'

export function useResendStaffInvitationMutation() {
  const [sendResending] = useMutation(ResendStaffInvitationDocument)

  async function resendStaffInvitation(id: string) {
    await sendResending({ variables: { id } })
  }

  return { resendStaffInvitation }
}
