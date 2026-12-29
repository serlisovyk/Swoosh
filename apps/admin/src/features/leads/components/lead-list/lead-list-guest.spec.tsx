import {
  afterEach,
  beforeAll,
  describe,
  expect,
  jest,
  test,
} from '@jest/globals'
import { cleanup, screen, within } from '@testing-library/react'
import { enterGuestView } from '@/shared/session'
import {
  findRow,
  forgetGuestView,
  installPopoverStubs,
  renderPanel,
  stubGuestApi,
} from '@/tests/utils'

describe('LeadList for a guest', () => {
  beforeAll(installPopoverStubs)

  afterEach(async () => {
    cleanup()
    jest.restoreAllMocks()
    await forgetGuestView()
  })

  test.each([
    ['/leads/custom-orders', 'GuestCustomOrders', 'CustomOrders'],
    ['/leads/messages', 'GuestMessages', 'Messages'],
  ])(
    'hides who wrote at %s and opens nothing',
    async (address, sent, never) => {
      const api = stubGuestApi()
      enterGuestView()

      renderPanel(address)

      const row = await findRow('Hidden')
      const cells = within(row).getAllByText('Hidden')

      expect(cells).toHaveLength(3)
      expect(within(row).queryByRole('link')).toBeNull()
      expect(row.textContent).toContain('New')
      expect(row.textContent).toMatch(/Dec 27, 2026, 10:42\sAM/)
      expect(screen.queryByRole('searchbox')).toBeNull()
      expect(api.getOperationNames()).toContain(sent)
      expect(api.getOperationNames()).not.toContain(never)
    },
  )

  test('asks for no search, only for the status and the page', async () => {
    const api = stubGuestApi()
    enterGuestView()

    renderPanel('/leads/messages?search=jane&status=new')

    await findRow('Hidden')

    expect(api.leads).toHaveBeenCalledWith({
      input: { page: 1, pageSize: 20, status: 'NEW' },
    })
  })
})
