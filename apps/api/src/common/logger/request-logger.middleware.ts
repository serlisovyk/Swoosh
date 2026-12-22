import type { IncomingMessage, ServerResponse } from 'node:http'
import { Logger } from '@nestjs/common'
import { REQUEST_ID_HEADER } from '../../shared/constants/index.js'
import { requestIdStorage } from './logger.storage.js'
import { toLoggedPath, toRequestId, toRequestLevel } from './logger.utils.js'
import { REQUEST_CONTEXT } from './logger.constants.js'
import type { RequestEntry } from './logger.types.js'

const logger = new Logger(REQUEST_CONTEXT)

export function logRequest(
  request: IncomingMessage,
  response: ServerResponse,
  next: () => void,
): void {
  const startedAt = performance.now()
  const requestId = toRequestId(
    request.headers[REQUEST_ID_HEADER.toLowerCase()],
  )
  const { method, url = '' } = request

  response.setHeader(REQUEST_ID_HEADER, requestId)

  response.on('close', () => {
    const entry: RequestEntry = {
      method,
      path: toLoggedPath(url),
      durationMs: Math.round(performance.now() - startedAt),
    }

    requestIdStorage.run(requestId, () => {
      if (!response.writableFinished) {
        logger.warn('request aborted by the client', entry)
        return
      }

      const { statusCode } = response

      logger[toRequestLevel(statusCode)]('request completed', {
        ...entry,
        statusCode,
      })
    })
  })

  requestIdStorage.run(requestId, next)
}
