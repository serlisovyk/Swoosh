import {
  afterEach,
  beforeAll,
  describe,
  expect,
  jest,
  test,
} from '@jest/globals'
import { act, cleanup, fireEvent, screen } from '@testing-library/react'
import { enterGuestView } from '@/shared/session'
import type { ApiAnswer } from '@/tests/types'
import {
  createRefusal,
  installPopoverStubs,
  renderPanel,
  stubApi,
} from '@/tests/utils'

const ADDRESS = '/accept-invitation?token=a-token'

const DEAD_LINK =
  'The link no longer works. Ask the administrator for a new one.'

function stubAcceptance(
  answer: ApiAnswer = { data: { acceptStaffInvitation: true } },
) {
  const api = stubApi()

  api.answer.mockImplementation((operationName) => {
    if (operationName === 'AcceptStaffInvitation') return answer

    return createRefusal('UNAUTHORIZED')
  })

  return api
}

async function setPassword(password = 'new-secret', repeated = password) {
  const first = await screen.findByLabelText(/^New password \*$/)
  const second = screen.getByLabelText(/^New password again/)

  fireEvent.change(first, { target: { value: password } })
  fireEvent.change(second, { target: { value: repeated } })

  await act(
    async () =>
      void fireEvent.click(
        screen.getByRole('button', { name: 'Set password' }),
      ),
  )
}

describe('AcceptInvitationForm', () => {
  beforeAll(installPopoverStubs)

  afterEach(() => {
    cleanup()
    sessionStorage.clear()
    jest.restoreAllMocks()
  })

  test('sends the password with the token and leads to the sign-in', async () => {
    const api = stubAcceptance()
    const { router } = renderPanel(ADDRESS)

    await setPassword()

    expect(api.request).toHaveBeenCalledWith(
      expect.objectContaining({
        operationName: 'AcceptStaffInvitation',
        variables: { input: { token: 'a-token', password: 'new-secret' } },
      }),
    )
    expect(screen.getByText('Your password is set.')).toBeDefined()
    expect(router.state.location.search).toBe('')

    fireEvent.click(screen.getByRole('link', { name: 'Sign in' }))

    expect(await screen.findByRole('button', { name: 'Sign in' })).toBeDefined()
  })

  test('asks nobody who is here before it opens', async () => {
    const api = stubAcceptance()

    renderPanel(ADDRESS)

    expect(await screen.findByLabelText(/^New password \*$/)).toBeDefined()
    expect(api.request).not.toHaveBeenCalled()
  })

  test('leaves the guest view, so the sign-in shows its form', async () => {
    stubAcceptance()
    enterGuestView()
    renderPanel(ADDRESS)

    await setPassword()

    fireEvent.click(screen.getByRole('link', { name: 'Sign in' }))

    expect(await screen.findByRole('button', { name: 'Sign in' })).toBeDefined()
  })

  test('says that a refused link no longer works', async () => {
    stubAcceptance(createRefusal('VALIDATION_FAILED', { token: 'INVALID' }))
    renderPanel(ADDRESS)

    await setPassword()

    expect(screen.getByText(DEAD_LINK)).toBeDefined()
    expect(screen.queryByRole('button', { name: 'Set password' })).toBeNull()
  })

  test('says the same at once without a token', async () => {
    stubAcceptance()

    renderPanel('/accept-invitation')

    expect(await screen.findByText(DEAD_LINK)).toBeDefined()
  })

  test('sends nothing while the two passwords differ', async () => {
    const api = stubAcceptance()
    renderPanel(ADDRESS)

    await setPassword('new-secret', 'other-secret')

    expect(screen.getByText('The passwords do not match.')).toBeDefined()
    expect(api.request).not.toHaveBeenCalled()
  })

  test('keeps the form after another refusal', async () => {
    stubAcceptance(createRefusal('TOO_MANY_REQUESTS'))
    renderPanel(ADDRESS)

    await setPassword()

    expect(
      await screen.findByText('Too many requests. Try again a little later.'),
    ).toBeDefined()
    expect(screen.getByRole('button', { name: 'Set password' })).toBeDefined()
  })
})
