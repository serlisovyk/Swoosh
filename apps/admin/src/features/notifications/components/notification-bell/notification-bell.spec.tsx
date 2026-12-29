import {
  afterEach,
  beforeAll,
  describe,
  expect,
  jest,
  test,
} from '@jest/globals'
import { act, cleanup, screen, waitFor } from '@testing-library/react'
import { mockTurnstile } from '@/tests/utils/turnstile.utils'

mockTurnstile()

const { enterGuestView } = await import('@/shared/session')
const {
  createCountAnswer,
  createOrdersAnswer,
  createRefusal,
  createUserAnswer,
  forgetGuestView,
  installDialogStubs,
  installPopoverStubs,
  renderPanel,
  setTabHidden,
  stubApi,
  stubGuestApi,
} = await import('@/tests/utils')

const MINUTE = 60_000

function findBell(name: string) {
  return screen.findByRole('button', { name })
}

function stubPanelApi() {
  const api = stubApi()

  api.answer.mockImplementation((operationName) => {
    if (operationName === 'CurrentUser') return createUserAnswer('MANAGER')

    return createOrdersAnswer()
  })

  return api
}

function waitMinute() {
  return act(() => jest.advanceTimersByTimeAsync(MINUTE))
}

describe('NotificationBell', () => {
  beforeAll(installDialogStubs)

  beforeAll(installPopoverStubs)

  afterEach(() => {
    cleanup()
    jest.useRealTimers()
    jest.restoreAllMocks()
  })

  test.each([
    [0, 'Notifications', ''],
    [1, 'Notifications, 1 unread', '1'],
    [99, 'Notifications, 99 unread', '99'],
    [100, 'Notifications, 99+ unread', '99+'],
  ])('names and shows %s unread events', async (count, name, shown) => {
    const api = stubPanelApi()

    api.unreadCount.mockReturnValue(createCountAnswer(count))

    renderPanel('/orders')

    const bell = await findBell(name)

    expect(bell.textContent).toBe(shown)
    expect(screen.getAllByRole('button', { name })).toHaveLength(1)
  })

  test('asks again each minute', async () => {
    jest.useFakeTimers({ advanceTimers: true })

    const api = stubPanelApi()

    renderPanel('/orders')

    await findBell('Notifications')

    api.unreadCount.mockReturnValue(createCountAnswer(2))

    await waitMinute()

    expect(await findBell('Notifications, 2 unread')).toBeDefined()
  })

  test('sends nothing from a hidden tab and asks at once on the return', async () => {
    jest.useFakeTimers({ advanceTimers: true })

    const api = stubPanelApi()

    api.unreadCount.mockReturnValue(createCountAnswer(1))

    renderPanel('/orders')

    await findBell('Notifications, 1 unread')

    setTabHidden(true)

    await waitMinute()
    await waitMinute()

    expect(api.unreadCount).toHaveBeenCalledTimes(1)

    api.unreadCount.mockReturnValue(createCountAnswer(3))
    setTabHidden(false)

    expect(await findBell('Notifications, 3 unread')).toBeDefined()
    expect(api.unreadCount).toHaveBeenCalledTimes(2)
  })

  test('keeps the last number and says nothing when a poll fails', async () => {
    jest.useFakeTimers({ advanceTimers: true })

    const api = stubPanelApi()

    api.unreadCount.mockReturnValue(createCountAnswer(4))

    renderPanel('/orders')

    await findBell('Notifications, 4 unread')

    api.unreadCount.mockReturnValue(new Error('Offline'))

    await waitMinute()

    expect(api.unreadCount).toHaveBeenCalledTimes(2)
    expect(await findBell('Notifications, 4 unread')).toBeDefined()
    expect(screen.getByRole('alert').textContent).toBe('')

    api.unreadCount.mockReturnValue(createCountAnswer(5))

    await waitMinute()

    expect(await findBell('Notifications, 5 unread')).toBeDefined()
  })

  test('tells once that the session ended and opens the sign-in', async () => {
    jest.useFakeTimers({ advanceTimers: true })

    const api = stubPanelApi()

    const { router } = renderPanel('/orders')

    await findBell('Notifications')

    api.answer.mockReturnValue(createRefusal('UNAUTHORIZED'))
    api.unreadCount.mockReturnValue(createRefusal('UNAUTHORIZED'))

    await waitMinute()

    await waitFor(() => expect(router.state.location.pathname).toBe('/sign-in'))

    expect(
      screen.getAllByText('Your session has ended. Sign in again.', {
        selector: 'p',
      }),
    ).toHaveLength(1)

    const sent = api.unreadCount.mock.calls.length

    await waitMinute()

    expect(api.unreadCount).toHaveBeenCalledTimes(sent)
  })

  test('has no bell for a guest and asks nothing for one', async () => {
    jest.useFakeTimers({ advanceTimers: true })

    const api = stubGuestApi()

    enterGuestView()

    renderPanel('/orders')

    await screen.findByRole('heading', { name: 'Orders' })
    await waitMinute()

    expect(screen.queryByRole('button', { name: /Notifications/ })).toBeNull()
    expect(api.unreadCount).not.toHaveBeenCalled()

    await forgetGuestView()
  })
})
