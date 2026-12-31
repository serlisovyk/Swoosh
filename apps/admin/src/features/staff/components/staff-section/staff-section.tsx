import { Navigate } from 'react-router'
import { useStaffPage } from '../../hooks'
import { useStaffInvitationsQuery } from '../../queries'
import { InvitationList } from '../invitation-list'
import { StaffList } from '../staff-list'
import styles from './staff-section.module.css'

export function StaffSection() {
  const invitations = useStaffInvitationsQuery()
  const staff = useStaffPage()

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
        onRetry={staff.reload}
      />
      {staff.isPastLastPage && (
        <Navigate to={staff.getPageHref(staff.lastPage)} replace />
      )}
    </div>
  )
}
