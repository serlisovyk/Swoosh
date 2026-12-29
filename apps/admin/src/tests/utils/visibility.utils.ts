import { jest } from '@jest/globals'
import { act } from '@testing-library/react'

export function setTabHidden(isHidden: boolean) {
  jest.spyOn(document, 'hidden', 'get').mockReturnValue(isHidden)
  act(() => void document.dispatchEvent(new Event('visibilitychange')))
}
