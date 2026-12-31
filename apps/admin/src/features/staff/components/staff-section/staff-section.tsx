import { Navigate } from 'react-router'
import { useRoleDialog, useStaffPage } from '../../hooks'
import { useStaffInvitationsQuery } from '../../queries'
import { InvitationList } from '../invitation-list'
import { RoleDialog } from '../role-dialog'
import { StaffList } from '../staff-list'
import styles from './staff-section.module.css'

export function StaffSection() {
  const invitations = useStaffInvitationsQuery()
  const staff = useStaffPage()
  const roleDialog = useRoleDialog()

  return (
    <div className={styles.section}>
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
