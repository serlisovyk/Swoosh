import { Navigate } from 'react-router'
import { Button, useOpen } from '@swoosh/ui'
import {
  useInvitationRemoval,
  useInvitationResend,
  useRoleDialog,
  useStaffPage,
} from '../../hooks'
import { useStaffInvitationsQuery } from '../../queries'
import { INVITE_BUTTON_ID } from '../../constants'
import { InvitationList } from '../invitation-list'
import { InvitationRemoval } from '../invitation-removal'
import { InviteDialog } from '../invite-dialog'
import { RoleDialog } from '../role-dialog'
import { StaffList } from '../staff-list'
import styles from './staff-section.module.css'

export function StaffSection() {
  const invitations = useStaffInvitationsQuery()
  const staff = useStaffPage()
  const roleDialog = useRoleDialog()
  const inviteDialog = useOpen()

  const invitationActions = {
    rows: invitations.invitations,
    reload: reloadLists,
  }

  const { resend } = useInvitationResend(invitationActions)
  const removal = useInvitationRemoval(invitationActions)

  async function reloadLists() {
    await Promise.all([invitations.reload(), staff.reload()])
  }

  return (
    <div className={styles.section}>
      <Button
        id={INVITE_BUTTON_ID}
        icon="user-plus"
        className={styles.invite}
        onClick={inviteDialog.open}
      >
        Invite a person
      </Button>
      {invitations.isShown && (
        <InvitationList
          rows={invitations.invitations}
          isLoading={invitations.isLoading}
          errorMessage={invitations.errorMessage}
          onRetry={invitations.retry}
          onResend={resend}
          onCancel={removal.ask}
        />
      )}
      <StaffList
        page={staff.page}
        rows={staff.rows}
        total={staff.total}
        isLoading={staff.isLoading}
        errorMessage={staff.errorMessage}
        getPageHref={staff.getPageHref}
        onChangeRole={roleDialog.show}
        onRetry={staff.reload}
      />
      <InvitationRemoval removal={removal} />
      <InviteDialog
        isOpen={inviteDialog.isOpen}
        reload={invitations.reload}
        onClose={inviteDialog.close}
        onFound={roleDialog.show}
      />
      {roleDialog.target && (
        <RoleDialog
          target={roleDialog.target}
          isOpen={roleDialog.isOpen}
          rows={staff.rows}
          reload={staff.reload}
          onClose={roleDialog.close}
        />
      )}
      {staff.isPastLastPage && (
        <Navigate to={staff.getPageHref(staff.lastPage)} replace />
      )}
    </div>
  )
}
