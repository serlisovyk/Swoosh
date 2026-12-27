import { afterEach, describe, expect, test } from '@jest/globals'
import { dismissToast, getToasts } from '@ui/utils'
import { API_FAILURE_CODE } from '../../constants'
import { showFailure } from './show-failure.utils'

function getToastTexts() {
  return getToasts().map(({ text }) => text)
}

describe('showFailure', () => {
  afterEach(() => getToasts().forEach(({ id }) => dismissToast(id)))

  test('says why a request failed', () => {
    showFailure({ code: API_FAILURE_CODE.UNAVAILABLE, message: 'No shop.' })

    expect(getToastTexts()).toEqual(['No shop.'])
  })

  test('leaves the end of a session to its own message', () => {
    showFailure({ code: API_FAILURE_CODE.UNAUTHORIZED, message: 'Sign in.' })

    expect(getToastTexts()).toEqual([])
  })
})
