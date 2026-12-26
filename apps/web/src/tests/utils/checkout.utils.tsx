import { Activity, type ComponentType } from 'react'
import { ApolloProvider } from '@apollo/client/react'
import { expect } from '@jest/globals'
import { fireEvent, render, screen, waitFor } from '@testing-library/react'
import { SessionContext } from '@/shared/session/context'
import type { Session } from '@/shared/session/types'
import {
  CART_ANSWER,
  CHECKOUT_DELIVERY,
  GUEST,
  NO_ADDRESS_ANSWER,
} from '../constants'
import type { ApiAnswer, CheckoutStubProps } from '../types'
import { createApiClient } from './api-client.utils'

export async function renderCheckout(
  Checkout: ComponentType<CheckoutStubProps>,
  session: Session = GUEST,
  first: ApiAnswer = CART_ANSWER,
  addressAnswer: ApiAnswer = NO_ADDRESS_ANSWER,
) {
  window.history.replaceState(null, '', '/checkout')

  const api = createApiClient()
  api.answer.mockReturnValueOnce(first)

  if (session.isLoggedIn) api.answer.mockReturnValueOnce(addressAnswer)

  const page = (mode: 'visible' | 'hidden') => (
    <ApolloProvider client={api.client}>
      <SessionContext value={session}>
        <Activity mode={mode}>
          <Checkout delivery={CHECKOUT_DELIVERY} />
        </Activity>
      </SessionContext>
    </ApolloProvider>
  )

  const { rerender } = render(page('visible'))

  function leaveAndReturn() {
    rerender(page('hidden'))
    rerender(page('visible'))
  }

  await waitFor(() => expect(api.request).toHaveBeenCalled())

  return { ...api, leaveAndReturn }
}

export function getInput(label: RegExp) {
  return screen.getByLabelText<HTMLInputElement>(label)
}

export function typeInto(label: RegExp, value: string) {
  fireEvent.change(getInput(label), { target: { value } })
}

export function fillOrderForm() {
  typeInto(/^First name/, ' Jane ')
  typeInto(/^Last name/, 'Doe')
  typeInto(/^Email/, 'jane@example.com')
  typeInto(/^Phone/, '12025550123')
  fireEvent.click(getInput(/^I agree/))
}

export function placeOrder() {
  fireEvent.click(screen.getByRole('button', { name: 'Place order' }))
}

export async function renderForm(
  Checkout: ComponentType<CheckoutStubProps>,
  session: Session = GUEST,
  addressAnswer: ApiAnswer = NO_ADDRESS_ANSWER,
) {
  const page = await renderCheckout(
    Checkout,
    session,
    CART_ANSWER,
    addressAnswer,
  )

  await screen.findByRole('form', { name: 'Order' })

  return page
}

export function getSent({ request }: Awaited<ReturnType<typeof renderForm>>) {
  const orders = request.mock.calls.filter(([, headers]) => headers)

  return orders.map(([variables]) => variables)
}
