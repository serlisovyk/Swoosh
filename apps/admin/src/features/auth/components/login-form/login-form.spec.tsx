import {
  afterEach,
  beforeAll,
  describe,
  expect,
  jest,
  test,
} from '@jest/globals'
import { act, cleanup, fireEvent, screen } from '@testing-library/react'
import { CAPTCHA_TOKEN_HEADER } from '@swoosh/shared'
import type { ApiAnswer } from '@/tests/types'
import { mockTurnstile } from '@/tests/utils/turnstile.utils'

mockTurnstile()

const {
  createAttentionAnswer,
  createStatisticsAnswer,
  createOrdersAnswer,
  createRefusal,
  createUserAnswer,
  installPopoverStubs,
  renderPanel,
  stubApi,
} = await import('@/tests/utils')

const USER = createUserAnswer('ADMIN').data.me

function stubSignIn(loginAnswer: ApiAnswer = { data: { login: USER } }) {
  const api = stubApi()

  api.answer.mockImplementation((operationName) => {
    if (operationName === 'Login') return loginAnswer

    if (operationName === 'AdminOrders')
      return createOrdersAnswer({ total: 100 })

    if (operationName === 'Attention') return createAttentionAnswer()

    if (operationName === 'Statistics') return createStatisticsAnswer()

    return createRefusal('UNAUTHORIZED')
  })

  return api
}

function getEmail() {
  return screen.getByLabelText<HTMLInputElement>(/^Email/)
}

function getPassword() {
  return screen.getByLabelText<HTMLInputElement>(/^Password \*$/)
}

async function signIn() {
  await screen.findByRole('button', { name: 'Sign in' })

  fireEvent.change(getEmail(), { target: { value: 'jane@example.com' } })
  fireEvent.change(getPassword(), { target: { value: 'qwerty1235' } })

  await act(
    async () =>
      void fireEvent.click(screen.getByRole('button', { name: 'Sign in' })),
  )
}

function findHeading(name: string) {
  return screen.findByRole('heading', { level: 1, name })
}

describe('LoginForm', () => {
  beforeAll(installPopoverStubs)

  afterEach(() => {
    cleanup()
    jest.restoreAllMocks()
  })

  test('sends the email, the password and the token of the captcha', async () => {
    const api = stubSignIn()
    renderPanel('/sign-in')

    await signIn()

    expect(api.request).toHaveBeenCalledWith(
      expect.objectContaining({
        operationName: 'Login',
        variables: {
          input: { email: 'jane@example.com', password: 'qwerty1235' },
        },
        headers: expect.objectContaining({ [CAPTCHA_TOKEN_HEADER]: 'token-1' }),
      }),
    )
  })

  test.each([
    ['/sign-in?returnTo=%2Forders%3Fpage%3D2', '/orders?page=2', 'Orders'],
    ['/sign-in?returnTo=%2F%2Fevil.example', '/', 'Home'],
    ['/sign-in', '/', 'Home'],
  ])('goes on from %s to %s', async (address, target, heading) => {
    stubSignIn()
    const { router } = renderPanel(address)

    await signIn()

    expect(await findHeading(heading)).toBeDefined()

    const { pathname, search } = router.state.location

    expect(`${pathname}${search}`).toBe(target)
  })

  test('tells a buyer that they have no access, not the form again', async () => {
    stubSignIn({ data: { login: createUserAnswer('USER').data.me } })
    renderPanel('/sign-in')

    await signIn()

    expect(await findHeading('No access')).toBeDefined()
  })

  test.each([
    [
      'a wrong password',
      createRefusal('UNAUTHORIZED'),
      'Wrong email or password.',
    ],
    [
      'too many attempts',
      createRefusal('TOO_MANY_REQUESTS'),
      'Too many requests. Try again a little later.',
    ],
    [
      'a refused captcha',
      createRefusal('CAPTCHA_FAILED'),
      'The check that you are not a robot failed. Try again.',
    ],
    [
      'no API',
      new TypeError('Failed to fetch'),
      'The shop cannot be reached. Check the connection and retry.',
    ],
  ])(
    'announces %s, keeps the email and drops the password',
    async (_, answer, message) => {
      stubSignIn(answer)
      renderPanel('/sign-in')

      await signIn()

      const failure = await screen.findByText(message)

      expect(failure.closest('[role="alert"]')).not.toBeNull()
      expect(getEmail().value).toBe('jane@example.com')
      expect(getPassword().value).toBe('')
    },
  )

  test('leads to the recovery of a password on the storefront', async () => {
    stubSignIn()
    renderPanel('/sign-in')

    const link = await screen.findByRole('link', { name: 'Forgot password?' })

    expect(link.getAttribute('href')).toBe(
      'http://localhost:3100/forgot-password',
    )
  })

  test('lets a signed-in person go on at once', async () => {
    stubApi().answer.mockReturnValue(createUserAnswer('MANAGER'))

    const { router } = renderPanel('/sign-in?returnTo=%2Forders%3Fpage%3D2')

    expect(await findHeading('Orders')).toBeDefined()
    expect(router.state.location.search).toBe('?page=2')
  })

  test('shows the form while the API cannot be reached', async () => {
    stubApi().answer.mockReturnValue(new TypeError('Failed to fetch'))

    renderPanel('/sign-in')

    expect(await screen.findByRole('button', { name: 'Sign in' })).toBeDefined()
  })
})
