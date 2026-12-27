import { TransformStream } from 'node:stream/web'

process.env.WEB_URL = 'http://localhost:3100'

Object.assign(globalThis, {
  TransformStream,
  fetch: () => Promise.reject(new Error('A test has no network')),
})
