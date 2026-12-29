import {
  afterEach,
  beforeAll,
  describe,
  expect,
  jest,
  test,
} from '@jest/globals'
import { cleanup, fireEvent, screen, waitFor } from '@testing-library/react'
import { NotificationEvent } from '@/shared/graphql/generated'
import {
  createCountAnswer,
  createNotification,
  createNotificationsAnswer,
  createRefusal,
  installDialogStubs,
  installPopoverStubs,
  openNotifications,
  renderPanel,
  stubNotificationsApi,
} from '@/tests/utils'

function getSent(api: ReturnType<typeof stubNotificationsApi>, name: string) {
  return api.request.mock.calls
    .map(([call]) => call)
    .filter((call) => call.operationName === name)
    .map((call) => call.variables)
}

describe('NotificationList', () => {
  beforeAll(installDialogStubs)

  beforeAll(installPopoverStubs)

  afterEach(() => {
    cleanup()
    jest.restoreAllMocks()
  })

  test('shows the last twenty events, what and when, and which are unread', async () => {
    const api = stubNotificationsApi()
    const older = createNotification({
      id: 11,
      subjectName: '10213',
      isRead: true,
    })

    api.list.mockReturnValue(
      createNotificationsAnswer([createNotification(), older]),
    )

    renderPanel('/orders')

    const dialog = await openNotifications()

    expect(dialog.getByText('Loading')).toBeDefined()

    const [newest, oldest] = await dialog.findAllByRole('link')

    expect(newest?.textContent).toBe(
      'Unread New order 10214Dec 29, 2026, 10:42 AM',
    )
    expect(oldest?.textContent).toBe('New order 10213Dec 29, 2026, 10:42 AM')
    expect(getSent(api, 'Notifications')).toEqual([{ input: { pageSize: 20 } }])
  })

  test.each([
    [NotificationEvent.ORDER_PLACED, '10214', 'New order 10214', '/orders/a1'],
    [
      NotificationEvent.INDIVIDUAL_ORDER_SENT,
      null,
      'New custom order request',
      '/leads/custom-orders/a1',
    ],
    [
      NotificationEvent.CONTACT_REQUEST_SENT,
      null,
      'New message',
      '/leads/messages/a1',
    ],
    [
      NotificationEvent.REVIEW_PENDING,
      'Harbor Low',
      'Review of Harbor Low to check',
      '/reviews',
    ],
    [
      NotificationEvent.REFUND_FAILED,
      '10214',
      'Refund failed for order 10214',
      '/orders/a1',
    ],
  ])('names %s and leads to it', async (event, subjectName, text, path) => {
    const api = stubNotificationsApi()
    const notification = createNotification({
      event,
      subjectName,
      subjectId: 'a1',
    })

    api.list.mockReturnValue(createNotificationsAnswer([notification]))

    renderPanel('/orders')

    const dialog = await openNotifications()
    const link = await dialog.findByRole('link')

    expect(link.textContent).toContain(text)
    expect(link.getAttribute('href')).toBe(path)
  })

  test('says when nothing happened', async () => {
    const api = stubNotificationsApi()

    api.list.mockReturnValue(createNotificationsAnswer([]))

    renderPanel('/orders')

    const dialog = await openNotifications()

    expect(await dialog.findByText('Nothing new')).toBeDefined()
    expect(
      dialog.queryByRole('button', { name: 'Mark all as read' }),
    ).toBeNull()
  })

  test('says why the list did not load and reads it again', async () => {
    const api = stubNotificationsApi()

    api.list.mockReturnValueOnce(createRefusal('TOO_MANY_REQUESTS'))

    renderPanel('/orders')

    const dialog = await openNotifications()

    expect(await dialog.findByRole('alert')).toBeDefined()

    fireEvent.click(dialog.getByRole('button', { name: 'Try again' }))

    expect(await dialog.findByRole('link')).toBeDefined()
  })

  test('asks for the list and the number each time it opens', async () => {
    const api = stubNotificationsApi()

    renderPanel('/orders')

    const dialog = await openNotifications()

    await dialog.findByRole('link')
    fireEvent.click(dialog.getByRole('button', { name: 'Close' }))

    api.unreadCount.mockReturnValue(createCountAnswer(2))
    api.list.mockReturnValue(
      createNotificationsAnswer([createNotification({ subjectName: '10215' })]),
    )

    const reopened = await openNotifications()

    expect(await reopened.findByText('New order 10215')).toBeDefined()
    expect(
      await screen.findByRole('button', { name: 'Notifications, 2 unread' }),
    ).toBeDefined()
  })

  test('marks an unread event, closes and opens what it names', async () => {
    const api = stubNotificationsApi()

    api.unreadCount.mockReturnValue(createCountAnswer(1))

    const { router } = renderPanel('/orders')

    const dialog = await openNotifications()
    const link = await dialog.findByRole('link')

    api.unreadCount.mockReturnValue(createCountAnswer(0))
    fireEvent.click(link)

    expect(screen.queryByRole('dialog')).toBeNull()

    await waitFor(() =>
      expect(router.state.location.pathname).toBe('/orders/order-1'),
    )

    expect(
      await screen.findByRole('button', { name: 'Notifications' }),
    ).toBeDefined()
    expect(getSent(api, 'MarkNotificationRead')).toEqual([{ id: 12 }])
  })

  test('reads the open page anew when the event leads to it', async () => {
    const api = stubNotificationsApi()

    renderPanel('/orders/order-1')

    const dialog = await openNotifications()
    const link = await dialog.findByRole('link')

    expect(getSent(api, 'AdminOrder')).toHaveLength(1)

    fireEvent.click(link)

    await waitFor(() => expect(getSent(api, 'AdminOrder')).toHaveLength(2))
  })

  test('shows a followed event as read before the list answers again', async () => {
    const api = stubNotificationsApi()

    renderPanel('/orders')

    const dialog = await openNotifications()

    fireEvent.click(await dialog.findByRole('link'))
    await waitFor(() => expect(api.mark).toHaveBeenCalled())

    api.list.mockReturnValue(new Promise(() => {}))

    const reopened = await openNotifications()

    await waitFor(() => expect(reopened.queryByText('Unread')).toBeNull())

    expect(reopened.getByRole('link')).toBeDefined()
  })

  test('does not mark again an event that is read', async () => {
    const api = stubNotificationsApi()

    api.list.mockReturnValue(
      createNotificationsAnswer([createNotification({ isRead: true })]),
    )

    const { router } = renderPanel('/orders')

    const dialog = await openNotifications()

    fireEvent.click(await dialog.findByRole('link'))

    await waitFor(() =>
      expect(router.state.location.pathname).toBe('/orders/order-1'),
    )
    await waitFor(() => expect(getSent(api, 'AdminOrder')).toHaveLength(1))

    expect(api.mark).not.toHaveBeenCalled()
  })

  test('opens the page though the mark fails and says nothing', async () => {
    const api = stubNotificationsApi()

    api.mark.mockReturnValue(new Error('Offline'))

    const { router } = renderPanel('/orders')

    const dialog = await openNotifications()

    fireEvent.click(await dialog.findByRole('link'))

    await waitFor(() => expect(api.mark).toHaveBeenCalled())

    expect(router.state.location.pathname).toBe('/orders/order-1')
    expect(screen.getByRole('alert').textContent).toBe('')
  })

  test('marks everything up to the newest event shown', async () => {
    const api = stubNotificationsApi()
    const older = createNotification({ id: 11, subjectName: '10213' })

    api.unreadCount.mockReturnValue(createCountAnswer(2))
    api.list.mockReturnValue(
      createNotificationsAnswer([createNotification(), older]),
    )

    renderPanel('/orders')

    const dialog = await openNotifications()

    await dialog.findAllByRole('link')

    api.unreadCount.mockReturnValue(createCountAnswer(0))
    api.list.mockReturnValue(
      createNotificationsAnswer([
        createNotification({ isRead: true }),
        { ...older, isRead: true },
      ]),
    )
    fireEvent.click(dialog.getByRole('button', { name: 'Mark all as read' }))

    await waitFor(() => expect(dialog.queryByText('Unread')).toBeNull())

    expect(
      await screen.findByRole('button', { name: 'Notifications' }),
    ).toBeDefined()
    expect(getSent(api, 'MarkAllNotificationsRead')).toEqual([{ upTo: 12 }])
  })

  test('tells when marking all failed', async () => {
    const api = stubNotificationsApi()

    api.mark.mockReturnValue(createRefusal('TOO_MANY_REQUESTS'))

    renderPanel('/orders')

    const dialog = await openNotifications()

    await dialog.findByRole('link')
    fireEvent.click(dialog.getByRole('button', { name: 'Mark all as read' }))

    const toasts = await screen.findAllByText(
      'Too many requests. Try again a little later.',
    )

    expect(toasts.length).toBeGreaterThan(0)
    expect(dialog.getByText('Unread')).toBeDefined()
  })
})
