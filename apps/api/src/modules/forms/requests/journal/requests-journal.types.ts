import type { RequestStatus } from '../requests.enums'

export interface DatedRecord {
  id: string
  createdAt: Date
}

export interface JournaledRequest extends DatedRecord {
  status: RequestStatus
}
