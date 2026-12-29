import {
  afterEach,
  beforeAll,
  beforeEach,
  describe,
  expect,
  jest,
  test,
} from '@jest/globals'
import { cleanup, screen, within } from '@testing-library/react'
import { enterGuestView } from '@/shared/session'
import {
  forgetGuestView,
  installDialogStubs,
  installPopoverStubs,
  renderPanel,
  stubGuestApi,
  stubOrderApi,
} from '@/tests/utils'

async function findMenu() {
  return within(await screen.findByRole('navigation', { name: 'Sections' }))
}

describe('JournalList for a guest', () => {
  beforeAll(installDialogStubs)

  beforeAll(installPopoverStubs)

  afterEach(async () => {
    cleanup()
    jest.restoreAllMocks()
    await forgetGuestView()
  })

  describe('with the view of a guest', () => {
    beforeEach(enterGuestView)

    test('says that the section is for the staff, and asks nothing', async () => {
      const api = stubGuestApi()

      renderPanel('/journal')

      expect(
        await screen.findByText('The journal is for the staff only.'),
      ).toBeDefined()
      expect(screen.queryByRole('table')).toBeNull()
      expect(api.getOperationNames()).toEqual(['CurrentUser'])
    })

    test('leaves the journal out of the menu', async () => {
      stubGuestApi()

      renderPanel('/journal')

      const menu = await findMenu()

      expect(menu.getByRole('link', { name: 'Orders' })).toBeDefined()
      expect(menu.queryByRole('link', { name: 'Journal' })).toBeNull()
      expect(menu.queryByText('Team')).toBeNull()
    })
  })

  test('has the journal in the menu of the staff', async () => {
    stubOrderApi()

    renderPanel('/journal')

    const menu = await findMenu()

    expect(menu.getByRole('link', { name: 'Journal' })).toBeDefined()
  })
})
