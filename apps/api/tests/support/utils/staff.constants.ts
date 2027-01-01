import { refusal } from './answers.utils'

export const INVITE = `mutation ($input: InviteStaffMemberInput!) {
  inviteStaffMember(input: $input) { id name email role createdAt expiresAt }
}`

export const RESEND_INVITATION = `mutation ($id: ID!) {
  resendStaffInvitation(id: $id) { id expiresAt }
}`

export const CANCEL_INVITATION = `mutation ($id: ID!) {
  cancelStaffInvitation(id: $id)
}`

export const INVITATIONS = `query ($input: StaffInvitationsInput!) {
  staffInvitations(input: $input) { total items { email role } }
}`

export const ACCEPT = `mutation ($input: AcceptStaffInvitationInput!) {
  acceptStaffInvitation(input: $input)
}`

export const STAFF_PASSWORD = 'staff-secret'

export const INVITEE = {
  name: 'Jane Doe',
  email: 'jane@example.com',
  role: 'MANAGER',
}

export const DEAD_INVITATION = refusal('VALIDATION_FAILED', {
  token: 'INVALID',
})
