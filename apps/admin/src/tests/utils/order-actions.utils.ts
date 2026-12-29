import { fireEvent, screen, within } from '@testing-library/react'
import {
  OrderStatus,
  PaymentMethod,
  UserRole,
} from '@/shared/graphql/generated'
import type { OrderOverrides } from '../types'
import { createOrderAnswer, stubOrderApi } from './orders.utils'
import { renderPanel } from './panel.utils'

export const STALE_ORDER_MESSAGE =
  'The order has changed meanwhile, so nothing was done. Check it and try again.'

export const CASH_ORDER = {
  paymentMethod: PaymentMethod.CASH,
  paymentStatus: null,
}

export const ACTION_BUTTON_NAMES =
  /^(Mark as sent|Ready for pickup|Complete|Cancel|Refund)$/

export function createOrderChangeAnswer(
  operation: string,
  overrides: OrderOverrides,
) {
  const order = {
    __typename: 'AdminOrder',
    id: 'order-10214',
    status: OrderStatus.COMPLETED,
    statusChangedAt: new Date('2026-12-28T14:10:00').toISOString(),
    statusChangedBy: null,
    paymentStatus: null,
    ...overrides,
  }

  return { data: { [operation]: order } }
}

export async function openOrderPage(
  overrides: OrderOverrides = CASH_ORDER,
  role: UserRole = UserRole.ADMIN,
) {
  const api = stubOrderApi(createOrderAnswer(overrides), role)
  renderPanel('/orders/order-10214')

  await screen.findByRole('heading', { level: 1, name: 'Order 10214' })

  return api
}

export function getActionButtonNames() {
  return screen
    .queryAllByRole('button', { name: ACTION_BUTTON_NAMES })
    .map((button) => button.textContent)
}

export function pressButton(name: string) {
  fireEvent.click(screen.getByRole('button', { name }))
}

export function getDialog(name: string) {
  return screen.getByRole('dialog', { name })
}

export function confirmDialog(dialog: HTMLElement, name: string) {
  fireEvent.click(within(dialog).getByRole('button', { name }))
}
