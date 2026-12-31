import { ListFooter } from '@/shared/list'
import { useUserId } from '@/shared/session'
import { createStaffColumns } from '../../utils/staff-columns'
import { STAFF_PAGE_SIZE, STAFF_RESULTS_ID } from '../../constants'
import type { StaffListProps } from '../../types'
import { TitledTable } from '../titled-table'

export function StaffList({
  page,
  rows,
  total,
  isLoading,
  errorMessage,
  getPageHref,
  onChangeRole,
  onRetry,
}: StaffListProps) {
  const userId = useUserId()

  const columns = createStaffColumns({ userId, onChangeRole })

  return (
    <TitledTable
      title="Staff"
      resultsId={STAFF_RESULTS_ID}
      columns={columns}
      rows={rows}
      isLoading={isLoading}
      errorMessage={errorMessage}
      onRetry={onRetry}
    >
      <ListFooter
        page={page}
        pageSize={STAFF_PAGE_SIZE}
        shownCount={isLoading ? 0 : rows.length}
        total={total}
        getPageHref={getPageHref}
      />
    </TitledTable>
  )
}
