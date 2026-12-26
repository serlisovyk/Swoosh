import { Activity, type ComponentType } from 'react'
import { ApolloProvider } from '@apollo/client/react'
import { expect } from '@jest/globals'
import { fireEvent, render, screen, waitFor } from '@testing-library/react'
import { SessionContext } from '@/shared/session/context'
import type { Session } from '@/shared/session/types'
import { CART_ANSWER, CHECKOUT_SHOPS, GUEST } from '../constants'
import type { ApiAnswer, CheckoutStubProps } from '../types'
import { createApiClient } from './api-client.utils'

export async function renderCheckout(
  Checkout: ComponentType<CheckoutStubProps>,
  session: Session = GUEST,
  first: ApiAnswer = CART_ANSWER,
) {
  window.history.replaceState(null, '', '/checkout')

  const api = createApiClient()
  api.answer.mockReturnValueOnce(first)

  const page = (mode: 'visible' | 'hidden') => (
    <ApolloProvider client={api.client}>
      <SessionContext value={session}>
        <Activity mode={mode}>
          <Checkout shops={CHECKOUT_SHOPS} />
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
) {
  const page = await renderCheckout(Checkout, session)

  await screen.findByRole('form', { name: 'Order' })

  return page
}

export function getSent({ request }: Awaited<ReturnType<typeof renderForm>>) {
  const orders = request.mock.calls.filter(([, headers]) => headers)

  return orders.map(([variables]) => variables)
}
