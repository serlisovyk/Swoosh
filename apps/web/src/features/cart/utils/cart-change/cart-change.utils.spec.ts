import { describe, expect, jest, test } from '@jest/globals'
import { createApiClient } from '@/tests/utils'
import {
  changeCart,
  settleCartChanges,
  waitingChanges,
} from './cart-change.utils'

describe('settleCartChanges', () => {
  test('says that nothing was on its way', async () => {
    const wasChanging = await settleCartChanges()

    expect(wasChanging).toBe(false)
  })

  test('waits for a change that is on its way', async () => {
    const { client } = createApiClient()
    const send = jest.fn(async () => undefined)

    void changeCart(client, send)

    const wasChanging = await settleCartChanges()

    expect(wasChanging).toBe(true)
    expect(send).toHaveBeenCalled()
    expect(await settleCartChanges()).toBe(false)
  })

  test('sends a waiting change at once and waits for it', async () => {
    const { client } = createApiClient()
    const send = jest.fn(async () => undefined)

    function sendNow() {
      waitingChanges.delete(sendNow)
      void changeCart(client, send)
    }

    waitingChanges.add(sendNow)

    const wasChanging = await settleCartChanges()

    expect(wasChanging).toBe(true)
    expect(send).toHaveBeenCalled()
  })
})
