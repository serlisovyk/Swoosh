import { API_FAILURE_CODE } from '@/shared/apollo'

export const ORDER_TOKEN_PARAMETER = 'token'

export const ORDERS_PAGE_SIZE = 10

export const LAST_POSSIBLE_PAGE = 10_000

export const SKELETON_BOX_KEYS = ['first', 'second', 'third']

export const MISSING_ORDER_CODES: string[] = [
  API_FAILURE_CODE.NOT_FOUND,
  API_FAILURE_CODE.VALIDATION_FAILED,
  API_FAILURE_CODE.BAD_REQUEST,
]
