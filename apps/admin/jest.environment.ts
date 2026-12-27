import { TransformStream } from 'node:stream/web'
import { TestEnvironment } from 'jest-environment-jsdom'

export default class RouterEnvironment extends TestEnvironment {
  constructor(...args: ConstructorParameters<typeof TestEnvironment>) {
    super(...args)

    Object.assign(this.global, {
      AbortController,
      AbortSignal,
      Headers,
      Request,
      Response,
      TextEncoder,
      TransformStream,
    })
  }
}
