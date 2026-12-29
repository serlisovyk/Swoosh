import {
  afterEach,
  beforeAll,
  describe,
  expect,
  jest,
  test,
} from '@jest/globals'
import { cleanup, screen } from '@testing-library/react'
import { enterGuestView } from '@/shared/session'
import {
  forgetGuestView,
  installPopoverStubs,
  renderPanel,
  stubGuestApi,
} from '@/tests/utils'

describe('LeadView for a guest', () => {
  beforeAll(installPopoverStubs)

  afterEach(async () => {
    cleanup()
    jest.restoreAllMocks()
    await forgetGuestView()
  })

  test.each([
    ['/leads/custom-orders/request-1', 'Custom order', 'custom orders'],
    ['/leads/messages/request-2', 'Message', 'messages'],
  ])(
    'says at %s that a request is for the staff',
    async (address, heading, list) => {
      const api = stubGuestApi()
      enterGuestView()

      renderPanel(address)

      await screen.findByRole('heading', { level: 1, name: heading })

      expect(screen.getByText('A request is for the staff only.')).toBeDefined()
      expect(
        screen.getByRole('link', { name: `Back to ${list}` }),
      ).toBeDefined()
      expect(api.getOperationNames()).toEqual(['CurrentUser'])
    },
  )
})
