import type { RequestStatus } from '../requests.enums'

export interface JournaledRequest {
  id: string
  status: RequestStatus
  createdAt: Date
}
