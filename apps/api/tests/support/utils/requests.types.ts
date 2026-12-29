export interface RequestKind {
  title: string
  table: string
  list: string
  input: string
  changeStatus: string
  namesFoundByPhone: string[]
}

export interface NewRequestRow {
  name: string
  email?: string
  phone?: string
  status?: string
}
