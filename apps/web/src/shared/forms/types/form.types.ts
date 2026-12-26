import type { FieldErrorCode, FieldErrors } from '@swoosh/shared'
import type { ApiFailure } from '@/shared/apollo'

export type FormValues = Record<string, string>

export type CodeMessages = Partial<Record<FieldErrorCode, string>>

export type FieldMessages = Record<string, CodeMessages>

export interface FormState {
  values: FormValues
  errors: FieldErrors
  failureMessage?: string
}

export interface FormOptions {
  messages: FieldMessages
  check: (values: FormValues) => FieldErrors
  send: (values: FormValues) => Promise<ApiFailure | undefined>
}

export interface RepeatedPassword {
  password?: string
}
