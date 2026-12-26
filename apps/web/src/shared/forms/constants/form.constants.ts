import type { FormState } from '../types'

export const DEFAULT_FIELD_MESSAGE = 'Check this field.'

export const SECRET_FIELDS = ['password', 'repeatPassword', 'currentPassword']

export const INITIAL_FORM_STATE: FormState = { values: {}, errors: {} }
