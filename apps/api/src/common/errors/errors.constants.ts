import { HttpStatus } from '@nestjs/common'
import { ApolloServerErrorCode } from '@apollo/server/errors'
import { ERROR_CODE, type ErrorCode } from '@swoosh/shared'

export const INTERNAL_MESSAGE = 'Internal server error'

export const MIN_SERVER_ERROR_STATUS = 500

export const SUGGESTION_PATTERN = / Did you mean [^?]*\?$/

export const STATUS_TO_ERROR_CODE: Partial<Record<number, ErrorCode>> = {
  [HttpStatus.UNAUTHORIZED]: ERROR_CODE.UNAUTHORIZED,
  [HttpStatus.FORBIDDEN]: ERROR_CODE.FORBIDDEN,
  [HttpStatus.NOT_FOUND]: ERROR_CODE.NOT_FOUND,
  [HttpStatus.CONFLICT]: ERROR_CODE.CONFLICT,
  [HttpStatus.TOO_MANY_REQUESTS]: ERROR_CODE.TOO_MANY_REQUESTS,
}

export const REQUEST_ERROR_CODES: unknown[] = [
  ApolloServerErrorCode.GRAPHQL_PARSE_FAILED,
  ApolloServerErrorCode.GRAPHQL_VALIDATION_FAILED,
  ApolloServerErrorCode.BAD_USER_INPUT,
  ApolloServerErrorCode.BAD_REQUEST,
  ApolloServerErrorCode.OPERATION_RESOLUTION_FAILURE,
]
