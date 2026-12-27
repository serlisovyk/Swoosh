export type ApiAnswer = Record<string, unknown> | Error

export interface ApiCall {
  url: string
  operationName: string
  variables: unknown
  headers: unknown
  credentials: string
}
