import type { ApolloClient } from '@apollo/client'
import { sessionStore } from '@swoosh/ui'
import { GUEST_VIEW_KEY } from '../../constants'

let isChosenInPage = false

export function isGuestViewChosen() {
  return isChosenInPage || sessionStore.read(GUEST_VIEW_KEY) !== null
}

export function enterGuestView() {
  isChosenInPage = true
  sessionStore.write(GUEST_VIEW_KEY, 'true')
}

export async function leaveGuestView(client: ApolloClient) {
  isChosenInPage = false
  sessionStore.remove(GUEST_VIEW_KEY)
  await client.clearStore()
}
