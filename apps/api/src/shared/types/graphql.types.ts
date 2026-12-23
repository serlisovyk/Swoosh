import type { IncomingMessage, ServerResponse } from 'node:http'

interface GraphqlRequest extends IncomingMessage {
  res: ServerResponse
  user?: object
}

export interface GraphqlContext {
  req: GraphqlRequest
}
