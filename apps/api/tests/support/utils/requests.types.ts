export type RequestTable = Pick<RequestKind, 'table'>

export interface RequestKind {
  title: string
  table: string
  list: string
  guestList: string
  single: string
  input: string
  changeStatus: string
  statusAction: string
  changeNote: string
  noteAction: string
  remove: string
  removalAction: string
  namesFoundByPhone: string[]
}

export interface NewRequestRow {
  name: string
  email?: string
  phone?: string
  status?: string
  createdAt?: string
}
