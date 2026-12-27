import {
  afterEach,
  beforeAll,
  describe,
  expect,
  jest,
  test,
} from '@jest/globals'
import { act, cleanup, fireEvent, screen } from '@testing-library/react'
import { CurrentUserDocument } from '@/shared/graphql/generated'
import type { ApiAnswer } from '@/tests/types'
import {
  createRefusal,
  createUserAnswer,
  installPopoverStubs,
  renderPanel,
  stubApi,
} from '@/tests/utils'

function stubLogOut(logOutAnswer: () => ApiAnswer) {
  const api = stubApi()
  let answerOfUser: ApiAnswer = createUserAnswer('USER')

  api.answer.mockImplementation((operationName) => {
    if (operationName !== 'LogOut') return answerOfUser

    const answer = logOutAnswer()

    if (!(answer instanceof Error)) {
      answerOfUser = createRefusal('UNAUTHORIZED')
    }

    return answer
  })

  return api
}

async function logOut() {
  const button = await screen.findByRole('button', { name: 'Log out' })

  await act(async () => void fireEvent.click(button))
}

describe('LogOutButton', () => {
  beforeAll(installPopoverStubs)

  afterEach(() => {
    cleanup()
    jest.restoreAllMocks()
  })

  test('ends the session and opens the sign-in without a return', async () => {
    stubLogOut(() => ({ data: { logout: true } }))
    const { client, router } = renderPanel('/orders?page=2')

    await logOut()

    expect(
      await screen.findByRole('heading', { level: 1, name: 'Sign in' }),
    ).toBeDefined()
    expect(router.state.location.pathname).toBe('/sign-in')
    expect(router.state.location.search).toBe('')
    expect(client.readQuery({ query: CurrentUserDocument })).toBeNull()
  })

  test('says why it failed and leaves the person where they are', async () => {
    stubLogOut(() => new TypeError('Failed to fetch'))
    const { router } = renderPanel('/orders')

    await logOut()

    const notifications = await screen.findByRole('region', {
      name: 'Notifications',
    })

    expect(notifications.textContent).toContain(
      'The shop cannot be reached. Check the connection and retry.',
    )
    expect(router.state.location.pathname).toBe('/orders')
  })
})
