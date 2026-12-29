import { REQUEST_STATUS_LABELS } from '@swoosh/shared'
import { RequestStatus } from '@/shared/graphql/generated'
import { ALL_OPTION } from '@/shared/list'
import type { StatusTone } from '@/shared/types'
import type { LeadStatusChoice, LeadStatusOption } from '../types'

export const LEADS_PAGE_SIZE = 20

export const LEAD_KIND = {
  CUSTOM_ORDER: 'CUSTOM_ORDER',
  MESSAGE: 'MESSAGE',
} as const

export const NO_LEAD_FILTERS = { search: '' }

export const LEAD_STATUS_TONES: Record<RequestStatus, StatusTone> = {
  [RequestStatus.NEW]: 'orange',
  [RequestStatus.IN_PROGRESS]: 'blue',
  [RequestStatus.CONTACTED]: 'blue',
  [RequestStatus.COMPLETED]: 'green',
  [RequestStatus.SPAM]: 'red',
  [RequestStatus.ARCHIVED]: 'grey',
}

export const STATUS_OPTIONS: LeadStatusOption[] = [
  { ...ALL_OPTION, status: undefined },
  {
    value: 'new',
    label: REQUEST_STATUS_LABELS.NEW,
    status: RequestStatus.NEW,
  },
  {
    value: 'in-progress',
    label: REQUEST_STATUS_LABELS.IN_PROGRESS,
    status: RequestStatus.IN_PROGRESS,
  },
  {
    value: 'contacted',
    label: REQUEST_STATUS_LABELS.CONTACTED,
    status: RequestStatus.CONTACTED,
  },
  {
    value: 'completed',
    label: REQUEST_STATUS_LABELS.COMPLETED,
    status: RequestStatus.COMPLETED,
  },
  {
    value: 'spam',
    label: REQUEST_STATUS_LABELS.SPAM,
    status: RequestStatus.SPAM,
  },
  {
    value: 'archived',
    label: REQUEST_STATUS_LABELS.ARCHIVED,
    status: RequestStatus.ARCHIVED,
  },
]

export const STATUS_CHOICES: LeadStatusChoice[] = STATUS_OPTIONS.flatMap(
  ({ label, status }) => (status ? [{ value: status, label }] : []),
)
