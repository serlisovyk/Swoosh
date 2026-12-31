import { afterEach, describe, expect, jest, test } from '@jest/globals'
import { toInvitationState } from './invitation-state.utils'

const END = new Date('2027-01-03T18:00:00').toISOString()

function setNow(moment: string) {
  jest.useFakeTimers({ now: new Date(moment) })
}

describe('toInvitationState', () => {
  afterEach(() => void jest.useRealTimers())

  test('says until when the link waits by the clock of the browser', () => {
    setNow('2026-12-31T12:00:00')

    const state = toInvitationState(END)

    expect(state.isEnded).toBe(false)
    expect(state.text).toMatch(/^Waiting until January 3, 6:00\sPM$/)
  })

  test.each(['2027-01-03T18:00:00', '2027-01-05T09:00:00'])(
    'says at %s that the link has ended',
    (now) => {
      setNow(now)

      expect(toInvitationState(END)).toEqual({
        isEnded: true,
        text: 'The link has ended',
      })
    },
  )
})
