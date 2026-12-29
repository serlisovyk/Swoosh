import type { LeadRow, StaffLeadRow } from '../../types'

export function isStaffLead(lead: LeadRow): lead is StaffLeadRow {
  return 'name' in lead
}
