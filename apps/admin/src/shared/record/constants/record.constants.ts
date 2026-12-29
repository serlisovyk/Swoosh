import { API_FAILURE_CODE, type ApiFailureCode } from '@swoosh/shared'

export const SKELETON_BOX_KEYS = ['status', 'content', 'details']

export const MISSING_RECORD_CODES: ApiFailureCode[] = [
  API_FAILURE_CODE.NOT_FOUND,
  API_FAILURE_CODE.BAD_REQUEST,
]
