import { existsSync } from 'node:fs'
import { resolve } from 'node:path'
import { describe, expect, test } from '@jest/globals'
import manifest from './manifest'

describe('manifest', () => {
  test('names icons that exist', () => {
    const { icons = [] } = manifest()

    expect(icons.map(({ sizes }) => sizes)).toEqual(['192x192', '512x512'])

    for (const { src } of icons) {
      expect(existsSync(resolve('public', `.${src}`))).toBe(true)
    }
  })
})
