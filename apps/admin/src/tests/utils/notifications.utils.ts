import { jest } from '@jest/globals'
import { fireEvent, screen, within } from '@testing-library/react'
import { NotificationEvent, UserRole } from '@/shared/graphql/generated'
import type { ApiAnswer, NotificationOverrides } from '../types'
import { createUserAnswer } from './answers.utils'
import { stubApi } from './api.utils'
import { createOrdersAnswer } from './orders.utils'

export function createNotification(overrides: NotificationOverrides = {}) {
  return {
    __typename: 'Notification',
    id: 12,
    createdAt: new Date('2026-12-29T10:42:00').toISOString(),
    event: NotificationEvent.ORDER_PLACED,
    subjectId: 'order-1',
    subjectName: '10214',
    isRead: false,
    ...overrides,
  }
}

export function createNotificationsAnswer(items = [createNotification()]) {
  const notifications = { __typename: 'NotificationsPage', items }

  return { data: { notifications } }
}

export function stubNotificationsApi() {
  const api = stubApi()

  const list = jest.fn<() => ApiAnswer | Promise<ApiAnswer>>()
  const mark = jest.fn<() => ApiAnswer | Promise<ApiAnswer>>()

  list.mockReturnValue(createNotificationsAnswer())
  mark.mockReturnValue({ data: { isMarked: true } })
  api.answer.mockImplementation((operationName) => {
    if (operationName === 'CurrentUser') {
      return createUserAnswer(UserRole.MANAGER)
    }
    if (operationName === 'Notifications') return list()
    if (operationName === 'MarkNotificationRead') return mark()
    if (operationName === 'MarkAllNotificationsRead') return mark()

    return createOrdersAnswer()
  })

  return { ...api, list, mark }
}

export async function openNotifications(name = /^Notifications/) {
  fireEvent.click(await screen.findByRole('button', { name }))

  return within(screen.getByRole('dialog', { name: 'Notifications' }))
}
