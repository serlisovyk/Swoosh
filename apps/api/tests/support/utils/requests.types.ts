export interface RequestKind {
  title: string
  table: string
  list: string
  single: string
  input: string
  changeStatus: string
  statusAction: string
  namesFoundByPhone: string[]
}

export interface NewRequestRow {
  name: string
  email?: string
  phone?: string
  status?: string
  createdAt?: string
}
