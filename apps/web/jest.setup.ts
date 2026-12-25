import { TransformStream } from 'node:stream/web'

Object.assign(globalThis, {
  TransformStream,
  fetch: () => Promise.reject(new Error('A test has no network')),
})
