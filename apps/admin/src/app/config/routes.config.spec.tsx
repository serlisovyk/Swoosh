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
import {
  createRefusal,
  createUserAnswer,
  installPopoverStubs,
  renderPanel,
  stubApi,
} from '@/tests/utils'

const UNREACHABLE_MESSAGE =
  'The shop cannot be reached. Check the connection and retry.'

function BrokenPage(): never {
  throw new Error('Broken on purpose')
}

function getAddress(router: ReturnType<typeof renderPanel>['router']) {
  const { pathname, search } = router.state.location

  return `${pathname}${search}`
}

function findHeading(name: string) {
  return screen.findByRole('heading', { level: 1, name })
}

describe('createRoutes', () => {
  beforeAll(installPopoverStubs)

  afterEach(() => {
    cleanup()
    jest.restoreAllMocks()
  })

  test.each(['MANAGER', 'ADMIN'])('lets the %s in', async (role) => {
    stubApi().answer.mockReturnValue(createUserAnswer(role))

    renderPanel('/orders')

    expect(await findHeading('Orders')).toBeDefined()
  })

  test('shows the home page at the start', async () => {
    stubApi().answer.mockReturnValue(createUserAnswer('ADMIN'))

    const { router } = renderPanel('/')

    expect(await findHeading('Home')).toBeDefined()
    expect(getAddress(router)).toBe('/')
    expect(document.title).toBe('Home | Swoosh Store')
  })

  test('says inside the shell that a page is not found', async () => {
    stubApi().answer.mockReturnValue(createUserAnswer('ADMIN'))
    const { router } = renderPanel('/nothing')

    expect(await findHeading('Page not found')).toBeDefined()
    expect(document.title).toBe('Page not found | Swoosh Store')
    expect(screen.getByRole('navigation', { name: 'Sections' })).toBeDefined()

    fireEvent.click(screen.getByRole('link', { name: 'Go to the start' }))

    expect(await findHeading('Home')).toBeDefined()
    expect(getAddress(router)).toBe('/')
  })

  test('sends a person who is not signed in to the sign-in and back', async () => {
    stubApi().answer.mockReturnValue(createRefusal('UNAUTHORIZED'))

    const { router } = renderPanel('/orders?page=2')

    expect(await findHeading('Sign in')).toBeDefined()
    expect(getAddress(router)).toBe('/sign-in?returnTo=%2Forders%3Fpage%3D2')
  })

  test.each([
    ['a buyer', 'USER'],
    ['a role that the panel does not know', 'PARTNER'],
  ])('tells %s that they have no access', async (_, role) => {
    stubApi().answer.mockReturnValue(createUserAnswer(role))

    renderPanel('/orders')

    expect(await findHeading('No access')).toBeDefined()
    expect(screen.getByText(/jane@example\.com/)).toBeDefined()
    expect(screen.queryByRole('heading', { name: 'Orders' })).toBeNull()
    expect(screen.queryByRole('navigation')).toBeNull()
  })

  test.each([
    ['gives no answer', new TypeError('Failed to fetch')],
    ['fails', createRefusal('INTERNAL')],
    ['answers without a user', { data: { me: null } }],
  ])(
    'keeps the person where they are while the API %s, and retries',
    async (_, answer) => {
      const api = stubApi()
      api.answer.mockReturnValue(answer)

      const { router } = renderPanel('/orders?page=2')

      const message = await screen.findByText(UNREACHABLE_MESSAGE)

      expect(document.title).toBe('No connection | Swoosh Store')
      expect(message.getAttribute('role')).toBe('alert')
      expect(getAddress(router)).toBe('/orders?page=2')

      api.answer.mockReturnValue(createUserAnswer('ADMIN'))
      fireEvent.click(screen.getByRole('button', { name: 'Try again' }))

      expect(await findHeading('Orders')).toBeDefined()
    },
  )

  test('asks who is here once, not for each change of the query', async () => {
    const api = stubApi()
    api.answer.mockReturnValue(createUserAnswer('ADMIN'))

    const { router } = renderPanel('/orders')

    await findHeading('Orders')
    await act(() => router.navigate('/orders?page=2'))

    const askedWho = api.request.mock.calls.filter(
      ([call]) => call.operationName === 'CurrentUser',
    )

    expect(askedWho).toHaveLength(1)
  })

  test('asks to sign in again once the session ends, and keeps the page', async () => {
    const api = stubApi()
    api.answer.mockReturnValue(createUserAnswer('ADMIN'))
    const { client, router } = renderPanel('/orders?page=2')

    await findHeading('Orders')

    api.answer.mockReturnValue(createRefusal('UNAUTHORIZED'))

    await act(async () => {
      await expect(
        client.query({
          query: CurrentUserDocument,
          fetchPolicy: 'network-only',
        }),
      ).rejects.toThrow('Refused')
    })

    expect(await findHeading('Sign in')).toBeDefined()
    expect(getAddress(router)).toBe('/sign-in?returnTo=%2Forders%3Fpage%3D2')
    expect(
      screen.getByRole('region', { name: 'Notifications' }).textContent,
    ).toContain('Your session has ended. Sign in again.')
  })

  test('offers to reload a page that broke', async () => {
    jest.spyOn(console, 'error').mockImplementation(() => {})
    stubApi().answer.mockReturnValue(createUserAnswer('ADMIN'))

    renderPanel('/broken', { path: '/broken', element: <BrokenPage /> })

    expect(await findHeading('Something went wrong')).toBeDefined()
    expect(
      screen.getByRole('button', { name: 'Reload the page' }),
    ).toBeDefined()
  })
})
