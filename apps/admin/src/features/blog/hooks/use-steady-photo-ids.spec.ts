import { afterEach, describe, expect, test } from '@jest/globals'
import { cleanup, renderHook } from '@testing-library/react'
import { useSteadyPhotoIds } from './use-steady-photo-ids'

const PHOTO = '![A pair](11111111-1111-4111-8111-111111111111)'

afterEach(cleanup)

describe('useSteadyPhotoIds', () => {
  test('keeps the same list while the text names the same photos', () => {
    const { result, rerender } = renderHook(useSteadyPhotoIds, {
      initialProps: PHOTO,
    })
    const first = result.current

    rerender(`Words.\n\n${PHOTO}`)

    expect(result.current).toBe(first)

    rerender('Words only.')

    expect(result.current).not.toBe(first)
  })
})
