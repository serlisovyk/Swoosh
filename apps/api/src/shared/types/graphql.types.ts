import type { IncomingMessage, ServerResponse } from 'node:http'

interface GraphqlRequest extends IncomingMessage {
  res: ServerResponse
}

export interface GraphqlContext {
  req: GraphqlRequest
}
