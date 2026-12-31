import { Navigate } from 'react-router'
import { Button, useOpen } from '@swoosh/ui'
import { useRoleDialog, useStaffPage } from '../../hooks'
import { useStaffInvitationsQuery } from '../../queries'
import { InvitationList } from '../invitation-list'
import { InviteDialog } from '../invite-dialog'
import { RoleDialog } from '../role-dialog'
import { StaffList } from '../staff-list'
import styles from './staff-section.module.css'

export function StaffSection() {
  const invitations = useStaffInvitationsQuery()
  const staff = useStaffPage()
  const roleDialog = useRoleDialog()
  const inviteDialog = useOpen()

  return (
    <div className={styles.section}>
      <Button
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
