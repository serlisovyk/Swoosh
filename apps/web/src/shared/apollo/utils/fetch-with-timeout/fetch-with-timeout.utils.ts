import { SERVER_REQUEST_TIMEOUT_MS } from '../../constants'

export function fetchWithTimeout(
  input: RequestInfo | URL,
  init?: RequestInit,
): Promise<Response> {
  const signal = AbortSignal.timeout(SERVER_REQUEST_TIMEOUT_MS)

  return fetch(input, { ...init, cache: 'no-store', signal })
}
