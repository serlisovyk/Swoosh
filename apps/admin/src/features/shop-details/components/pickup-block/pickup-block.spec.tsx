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
  createShop,
  createShopDetailsAnswer,
  findBlock,
  findShopRow,
  forgetGuestView,
  installDialogStubs,
  installPopoverStubs,
  renderPanel,
  SHOPS,
  stubShopDetailsApi,
} from '@/tests/utils'

const NEW_SHOP = createShop('north', 'Swoosh North')

async function openNewShop() {
  const block = await findBlock('Pickup shops')

  fireEvent.click(block.getByRole('button', { name: 'New shop' }))

  return within(screen.getByRole('dialog', { name: 'New shop' }))
}

type Form = Awaited<ReturnType<typeof openNewShop>>

function fill(form: Form, label: RegExp, value: string) {
  const field = form.getByRole('textbox', { name: label })

  fireEvent.change(field, { target: { value } })
}

function fillShop(form: Form) {
  fill(form, /^Name/, NEW_SHOP.name)
  fill(form, /^Address/, NEW_SHOP.address)
  fill(form, /^Opening hours/, NEW_SHOP.openingHours)
}

describe('PickupBlock', () => {
  beforeAll(installDialogStubs)

  beforeAll(installPopoverStubs)

  afterEach(async () => {
    cleanup()
    jest.restoreAllMocks()
    await forgetGuestView()
  })

  test('lists every shop in the order of the API with its state', async () => {
    stubShopDetailsApi()

    renderPanel('/shop-details')
    const central = await findShopRow('Swoosh Central')
    const harbor = await findShopRow('Swoosh Harbor')
    const table = screen.getByRole('table', { name: 'Pickup shops' })
    const rows = within(table).getAllByRole('row').slice(1)

    expect(central.getByText(CENTRAL.address)).toBeDefined()
    expect(central.getByText(CENTRAL.openingHours)).toBeDefined()
    expect(central.getByText('Open')).toBeDefined()
    expect(harbor.getByText('Closed')).toBeDefined()
    expect(rows.map((row) => row.textContent)).toEqual(
      SHOPS.map(({ name }) => expect.stringContaining(name)),
    )
  })

  test('creates a shop and reads the list again', async () => {
    const api = stubShopDetailsApi()
    api.change.mockReturnValue({ data: { createPickupShop: NEW_SHOP } })

    renderPanel('/shop-details')
    const form = await openNewShop()
    api.details.mockReturnValue(createShopDetailsAnswer([...SHOPS, NEW_SHOP]))

    expect(
      form.getByText('One line, for example: Daily from 10 AM to 10 PM.'),
    ).toBeDefined()

    fillShop(form)
    fireEvent.click(form.getByRole('button', { name: 'Create' }))

    expect(await findShopRow('Swoosh North')).toBeDefined()
    expect(screen.getAllByText('Shop created')).not.toHaveLength(0)
    expect(screen.queryByRole('dialog')).toBeNull()
    expect(api.change).toHaveBeenCalledWith('CreatePickupShop', {
      input: {
        name: 'Swoosh North',
        address: NEW_SHOP.address,
        openingHours: NEW_SHOP.openingHours,
      },
    })
  })

  test.each([
    [/^Name/, '', 'Enter a name.'],
    [/^Name/, 'a'.repeat(101), 'A name has up to 100 characters.'],
    [/^Address/, ' ', 'Enter an address.'],
    [/^Address/, 'a'.repeat(201), 'An address has up to 200 characters.'],
    [/^Opening hours/, '', 'Enter the opening hours.'],
    [
      /^Opening hours/,
      'a'.repeat(101),
      'The opening hours have up to 100 characters.',
    ],
  ])('refuses %s as %j before sending', async (label, value, message) => {
    const api = stubShopDetailsApi()

    renderPanel('/shop-details')
    const form = await openNewShop()

    fillShop(form)
    fill(form, label, value)
    fireEvent.click(form.getByRole('button', { name: 'Create' }))

    expect(await form.findByText(message)).toBeDefined()
    expect(api.change).not.toHaveBeenCalled()
  })

  test('shows a taken name at the field', async () => {
    const api = stubShopDetailsApi()
    api.change.mockReturnValue(
      createRefusal('BAD_USER_INPUT', { name: 'TAKEN' }),
    )

    renderPanel('/shop-details')
    const form = await openNewShop()

    fillShop(form)
    fireEvent.click(form.getByRole('button', { name: 'Create' }))

    expect(
      await form.findByText('A shop with this name already exists.'),
    ).toBeDefined()
    expect(screen.getByRole('dialog')).toBeDefined()
  })

  test('changes a shop', async () => {
    const api = stubShopDetailsApi()
    const renamed = { ...CENTRAL, name: 'Swoosh Station' }
    api.change.mockReturnValue({ data: { updatePickupShop: renamed } })

    renderPanel('/shop-details')
    const row = await findShopRow('Swoosh Central')

    fireEvent.click(row.getByRole('button', { name: 'Edit Swoosh Central' }))
    const form = within(screen.getByRole('dialog', { name: 'Edit shop' }))

    expect(
      form.getByRole<HTMLInputElement>('textbox', { name: /^Address/ }).value,
    ).toBe(CENTRAL.address)

    fill(form, /^Name/, 'Swoosh Station')
    fireEvent.click(form.getByRole('button', { name: 'Save' }))

    expect(await findShopRow('Swoosh Station')).toBeDefined()
    expect(screen.getAllByText('Shop saved')).not.toHaveLength(0)
    expect(screen.queryByRole('dialog')).toBeNull()
    expect(api.change).toHaveBeenCalledWith('UpdatePickupShop', {
      id: 'central',
      input: {
        name: 'Swoosh Station',
        address: CENTRAL.address,
        openingHours: CENTRAL.openingHours,
      },
    })
  })

  test('keeps the page and what is typed when the list is not read again', async () => {
    const api = stubShopDetailsApi()
    api.change.mockReturnValue({ data: { createPickupShop: NEW_SHOP } })

    renderPanel('/shop-details')
    const contacts = await findBlock('Contacts')
    const phone = contacts.getByRole<HTMLInputElement>('textbox', {
      name: /Phone/,
    })
    fireEvent.change(phone, { target: { value: '555-0199' } })
    const form = await openNewShop()
    api.details.mockReturnValueOnce(createRefusal('INTERNAL'))

    fillShop(form)
    fireEvent.click(form.getByRole('button', { name: 'Create' }))
    const retry = await screen.findByRole('button', { name: 'Try again' })

    expect(phone.isConnected).toBe(true)
    expect(phone.value).toBe('555-0199')

    api.details.mockReturnValue(createShopDetailsAnswer([...SHOPS, NEW_SHOP]))
    fireEvent.click(retry)

    expect(await findShopRow('Swoosh North')).toBeDefined()

    await waitFor(() =>
      expect(screen.queryByRole('button', { name: 'Try again' })).toBeNull(),
    )

    expect(phone.isConnected).toBe(true)
    expect(phone.value).toBe('555-0199')
  })

  test('lets a guest neither create nor change a shop', async () => {
    stubShopDetailsApi(null)
    enterGuestView()

    renderPanel('/shop-details')
    const row = await findShopRow('Swoosh Central')
    const block = await findBlock('Pickup shops')

    for (const button of [
      block.getByRole<HTMLButtonElement>('button', { name: 'New shop' }),
      row.getByRole<HTMLButtonElement>('button', {
        name: 'Edit Swoosh Central',
      }),
    ]) {
      expect(button.disabled).toBe(true)
      expect(button.getAttribute('aria-describedby')).toBe('guest-shop-reason')
    }
  })
})
