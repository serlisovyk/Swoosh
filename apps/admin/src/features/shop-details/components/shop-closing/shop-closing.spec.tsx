import {
  afterEach,
  beforeAll,
  describe,
  expect,
  jest,
  test,
} from '@jest/globals'
import {
  cleanup,
  fireEvent,
  screen,
  waitFor,
  within,
} from '@testing-library/react'
import { enterGuestView } from '@/shared/session'
import {
  CENTRAL,
  createRefusal,
  createShopDetailsAnswer,
  findShopRow,
  forgetGuestView,
  GARDEN,
  HARBOR,
  installDialogStubs,
  installPopoverStubs,
  renderPanel,
  stubShopDetailsApi,
} from '@/tests/utils'

const LAST_REASON = 'The last open shop can not be closed.'

function getButton(name: string) {
  return screen.getByRole<HTMLButtonElement>('button', { name })
}

function getDescription(button: HTMLButtonElement) {
  const id = button.getAttribute('aria-describedby') ?? ''

  return document.getElementById(id)?.textContent
}

async function askToClose(name: string) {
  await findShopRow(name)

  fireEvent.click(getButton(`Close ${name}`))

  return within(screen.getByRole('dialog', { name: `Close ${name}?` }))
}

describe('ShopClosing', () => {
  beforeAll(installDialogStubs)

  beforeAll(installPopoverStubs)

  afterEach(async () => {
    cleanup()
    jest.restoreAllMocks()
    await forgetGuestView()
  })

  test('asks with the name and what follows before it closes', async () => {
    const api = stubShopDetailsApi()

    renderPanel('/shop-details')
    const dialog = await askToClose('Swoosh Garden')

    expect(
      dialog.getByText(
        'Buyers can no longer choose it. Orders already placed keep its name and address, but not its hours. Tell the buyers who have not picked up yet.',
      ),
    ).toBeDefined()
    expect(dialog.queryByText('This can not be undone.')).toBeNull()

    fireEvent.click(dialog.getByRole('button', { name: 'Go back' }))

    expect(screen.queryByRole('dialog')).toBeNull()
    expect(api.change).not.toHaveBeenCalled()
  })

  test('closes a shop', async () => {
    const api = stubShopDetailsApi()
    api.change.mockReturnValue({
      data: { setPickupShopOpen: { ...GARDEN, isOpen: false } },
    })

    renderPanel('/shop-details')
    const dialog = await askToClose('Swoosh Garden')

    fireEvent.click(dialog.getByRole('button', { name: 'Close shop' }))
    const row = await findShopRow('Swoosh Garden')

    expect(await row.findByText('Closed')).toBeDefined()
    expect(screen.getAllByText('Swoosh Garden is closed.')).not.toHaveLength(0)
    expect(screen.queryByRole('dialog')).toBeNull()
    expect(getButton('Open again Swoosh Garden').disabled).toBe(false)
    expect(getButton('Close Swoosh Central').disabled).toBe(true)
    expect(api.change).toHaveBeenCalledWith('SetPickupShopOpen', {
      id: 'garden',
      isOpen: false,
    })
  })

  test('opens a shop again without a question', async () => {
    const api = stubShopDetailsApi()
    api.change.mockReturnValue({
      data: { setPickupShopOpen: { ...HARBOR, isOpen: true } },
    })

    renderPanel('/shop-details')
    const row = await findShopRow('Swoosh Harbor')

    fireEvent.click(getButton('Open again Swoosh Harbor'))

    expect(await row.findByText('Open')).toBeDefined()
    expect(
      screen.getAllByText('Swoosh Harbor is open again.'),
    ).not.toHaveLength(0)
    expect(screen.queryByRole('dialog')).toBeNull()
    expect(api.change).toHaveBeenCalledWith('SetPickupShopOpen', {
      id: 'harbor',
      isOpen: true,
    })
  })

  test('says why a shop was not opened again', async () => {
    stubShopDetailsApi()

    renderPanel('/shop-details')
    const row = await findShopRow('Swoosh Harbor')

    fireEvent.click(getButton('Open again Swoosh Harbor'))

    expect(
      await screen.findAllByText('Something went wrong. Try again.'),
    ).not.toHaveLength(0)
    expect(row.getByText('Closed')).toBeDefined()
  })

  test('keeps the only open shop, with the reason at its button', async () => {
    const api = stubShopDetailsApi()
    api.details.mockReturnValue(createShopDetailsAnswer([CENTRAL, HARBOR]))

    renderPanel('/shop-details')
    await findShopRow('Swoosh Central')
    const button = getButton('Close Swoosh Central')

    expect(button.disabled).toBe(true)
    expect(getDescription(button)).toBe(LAST_REASON)
    expect(getButton('Open again Swoosh Harbor').disabled).toBe(false)
  })

  test('says that the shop is the last open one and reads the list again', async () => {
    const api = stubShopDetailsApi()
    api.change.mockReturnValue(createRefusal('CONFLICT'))

    renderPanel('/shop-details')
    const dialog = await askToClose('Swoosh Garden')
    api.details.mockReturnValue(
      createShopDetailsAnswer([{ ...CENTRAL, isOpen: false }, GARDEN]),
    )

    fireEvent.click(dialog.getByRole('button', { name: 'Close shop' }))

    expect(await dialog.findByText(LAST_REASON)).toBeDefined()

    await waitFor(() =>
      expect(getButton('Close Swoosh Garden').disabled).toBe(true),
    )

    fireEvent.click(dialog.getByRole('button', { name: 'Go back' }))

    expect(screen.queryByRole('dialog')).toBeNull()
    expect(document.activeElement).toBe(
      screen.getByRole('region', { name: 'Results' }),
    )
    expect(api.details).toHaveBeenCalledTimes(2)
  })

  test('keeps the question open after any other failure', async () => {
    stubShopDetailsApi()

    renderPanel('/shop-details')
    const dialog = await askToClose('Swoosh Garden')

    fireEvent.click(dialog.getByRole('button', { name: 'Close shop' }))

    await screen.findAllByText('Something went wrong. Try again.')

    expect(screen.getByRole('dialog')).toBeDefined()
    expect(dialog.queryByText(LAST_REASON)).toBeNull()
  })

  test('lets a guest neither close nor open a shop', async () => {
    stubShopDetailsApi(null)
    enterGuestView()

    renderPanel('/shop-details')
    await findShopRow('Swoosh Central')

    for (const name of ['Close Swoosh Central', 'Open again Swoosh Harbor']) {
      const button = getButton(name)

      expect(button.disabled).toBe(true)
      expect(getDescription(button)).toBe('A guest can not change the shop.')
    }
  })
})
