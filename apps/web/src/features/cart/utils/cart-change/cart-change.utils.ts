import type { ApolloClient } from '@apollo/client'
import { ERROR_CODE } from '@swoosh/shared'
import { toast } from '@swoosh/ui'
import { toApiFailure } from '@/shared/apollo'
import { CartDocument } from '@/shared/graphql/generated'
import {
  CART_FAILURE_MESSAGES,
  NOT_ENOUGH_STOCK_MESSAGE,
} from '../../constants'
import type { Cart } from '../../types'

export const waitingChanges = new Set<() => void>()

let lastChange: Promise<unknown> = Promise.resolve()
let unfinishedChanges = 0

async function showFailure(client: ApolloClient, error: unknown) {
  const { code, fields, message } = toApiFailure(error)

  const isShortOfStock = Boolean(fields?.quantity)

  const codeText = CART_FAILURE_MESSAGES[code] ?? message
  const failureText = isShortOfStock ? NOT_ENOUGH_STOCK_MESSAGE : codeText

  toast.error(failureText)

  if (!isShortOfStock && code !== ERROR_CODE.NOT_FOUND) return

  await client.refetchQueries({ include: [CartDocument] }).catch(() => {})
}

export function changeCart(
  client: ApolloClient,
  send: () => Promise<Cart | undefined>,
) {
  async function change() {
    try {
      const cart = await send()

      if (cart) client.writeQuery({ query: CartDocument, data: { cart } })
    } catch (error) {
      await showFailure(client, error)
    }
  }

  unfinishedChanges += 1

  const nextChange = lastChange.then(change).finally(() => {
    unfinishedChanges -= 1
  })
  lastChange = nextChange.catch(() => {})

  return nextChange
}

export async function settleCartChanges() {
  waitingChanges.forEach((sendNow) => sendNow())

  const wasChanging = unfinishedChanges > 0

  await lastChange

  return wasChanging
}
