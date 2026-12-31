import { useMutation } from '@apollo/client/react'
import {
  InviteStaffMemberDocument,
  type InviteStaffMemberInput,
} from '@/shared/graphql/generated'

export function useInviteStaffMemberMutation() {
  const [sendInvitation, { loading }] = useMutation(InviteStaffMemberDocument)

  async function inviteStaffMember(input: InviteStaffMemberInput) {
    const { data } = await sendInvitation({ variables: { input } })

    return data?.inviteStaffMember
  }

  return { inviteStaffMember, isInviting: loading }
}
