import { describe, expect, test } from '@jest/globals'
import { act, renderHook } from '@testing-library/react'
import { useOpen } from './use-open'

describe('useOpen', () => {
  test('is closed at first, then opens and closes', () => {
    const { result } = renderHook(() => useOpen())

    expect(result.current.isOpen).toBe(false)

    act(() => result.current.open())

    expect(result.current.isOpen).toBe(true)

    act(() => result.current.close())

    expect(result.current.isOpen).toBe(false)
  })
})
