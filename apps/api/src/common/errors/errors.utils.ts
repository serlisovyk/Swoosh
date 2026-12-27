import { HttpException, Logger } from '@nestjs/common'
import { unwrapResolverError } from '@apollo/server/errors'
import { DrizzleQueryError } from 'drizzle-orm'
import type { GraphQLFormattedError } from 'graphql'
import { ERROR_CODE, type ErrorExtensions } from '@swoosh/shared'
import { CaptchaException } from '@/common/captcha'
import { RateLimitException } from '@/common/throttler'
import { ValidationException } from '@/common/validation'
import { MIN_SERVER_ERROR_STATUS } from '@/shared/constants'
import {
  REQUEST_ERROR_CODES,
  STATUS_TO_ERROR_CODE,
  SUGGESTION_PATTERN,
} from './errors.constants'

const logger = new Logger('GraphqlErrors')

function toExceptionExtensions(exception: HttpException): ErrorExtensions {
  if (exception instanceof ValidationException) {
    return { code: ERROR_CODE.VALIDATION_FAILED, fields: exception.fields }
  }

  if (exception instanceof CaptchaException) {
    return { code: ERROR_CODE.CAPTCHA_FAILED }
  }

  if (exception instanceof RateLimitException) {
    return {
      code: ERROR_CODE.TOO_MANY_REQUESTS,
      retryAfter: exception.retryAfter,
    }
  }

  const code = STATUS_TO_ERROR_CODE[exception.getStatus()]

  return { code: code ?? ERROR_CODE.BAD_REQUEST }
}

export function formatError(
  formattedError: GraphQLFormattedError,
  error: unknown,
): GraphQLFormattedError {
  const { message, locations, path, extensions } = formattedError

  const exception = unwrapResolverError(error)

  const isClientException =
    exception instanceof HttpException &&
    exception.getStatus() < MIN_SERVER_ERROR_STATUS

  if (isClientException) {
    return {
      message: exception.message,
      locations,
      path,
      extensions: { ...toExceptionExtensions(exception) },
    }
  }

  const isRequestError =
    path === undefined && REQUEST_ERROR_CODES.includes(extensions?.code)

  if (isRequestError) {
    return {
      message: message.replace(SUGGESTION_PATTERN, ''),
      locations,
      extensions: { code: ERROR_CODE.BAD_REQUEST },
    }
  }

  if (exception instanceof DrizzleQueryError) {
    logger.error(`Failed query: ${exception.query}`, exception.cause?.stack)
  } else if (exception instanceof Error) {
    logger.error(exception.message, exception.stack)
  } else {
    logger.error(exception)
  }

  return {
    message: 'Internal server error',
    locations,
    path,
    extensions: { code: ERROR_CODE.INTERNAL },
  }
}
