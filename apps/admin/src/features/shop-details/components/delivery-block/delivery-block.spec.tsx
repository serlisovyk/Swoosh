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
import {
  createRefusal,
  DELIVERY,
  findBlock,
  installDialogStubs,
  installPopoverStubs,
  renderPanel,
  stubShopDetailsApi,
} from '@/tests/utils'

const NOTE =
  'The courier costs $10 and is free when the items come to $150 or more.'

async function renderDelivery() {
  const api = stubShopDetailsApi()

  const { router } = renderPanel('/shop-details')
  const block = await findBlock('Delivery')
  const price = block.getByRole<HTMLInputElement>('textbox', {
    name: /Courier price/,
  })
  const freeFrom = block.getByRole<HTMLInputElement>('textbox', {
    name: /Free from/,
  })

  function save() {
    fireEvent.click(block.getByRole('button', { name: 'Save prices' }))
  }

  return { api, router, block, price, freeFrom, save }
}

function write(field: HTMLInputElement, value: string) {
  fireEvent.change(field, { target: { value } })
}

describe('DeliveryBlock', () => {
  beforeAll(installDialogStubs)

  beforeAll(installPopoverStubs)

  afterEach(() => {
    cleanup()
    jest.restoreAllMocks()
  })

  test('shows the prices in dollars and what a buyer gets', async () => {
    const { block, price, freeFrom } = await renderDelivery()

    expect(price.value).toBe('10')
    expect(freeFrom.value).toBe('150')
    expect(block.getByText(NOTE)).toBeDefined()
  })

  test('follows what is typed in the line under the fields', async () => {
    const { block, price, freeFrom } = await renderDelivery()

    write(freeFrom, '0')

    expect(
      await block.findByText('The courier is free for every order.'),
    ).toBeDefined()

    write(price, '12,5')

    await waitFor(() => expect(block.queryByText(/^The courier/)).toBeNull())
  })

  test.each([
    ['', 'Enter a price.'],
    ['12,5', 'Enter a sum like 10 or 9.50, from 0 to 1,000,000.'],
    ['-1', 'Enter a sum like 10 or 9.50, from 0 to 1,000,000.'],
  ])('refuses the price %j before sending', async (value, message) => {
    const { api, block, price, save } = await renderDelivery()

    write(price, value)
    save()

    expect(await block.findByText(message)).toBeDefined()
    expect(api.change).not.toHaveBeenCalled()
  })

  test.each([
    ['', 'Enter a sum.'],
    ['a lot', 'Enter a sum like 10 or 9.50, from 0 to 1,000,000.'],
  ])('refuses the sum %j before sending', async (value, message) => {
    const { api, block, freeFrom, save } = await renderDelivery()

    write(freeFrom, value)
    save()

    expect(await block.findByText(message)).toBeDefined()
    expect(api.change).not.toHaveBeenCalled()
  })

  test('saves both prices in cents', async () => {
    const { api, price, freeFrom, save } = await renderDelivery()
    api.change.mockReturnValue({
      data: {
        updateDeliveryPrices: {
          ...DELIVERY,
          courierPrice: 1250,
          freeCourierFrom: 0,
        },
      },
    })

    write(price, '12.5')
    write(freeFrom, '0')
    save()

    expect(
      await screen.findAllByText('Delivery prices saved'),
    ).not.toHaveLength(0)
    expect(price.value).toBe('12.50')
    expect(freeFrom.value).toBe('0')
    expect(api.change).toHaveBeenCalledWith('UpdateDeliveryPrices', {
      input: { courierPrice: 1250, freeCourierFrom: 0 },
    })
  })

  test('sends nothing when nothing was changed', async () => {
    const { api, price, save } = await renderDelivery()

    write(price, '10.00')
    save()

    expect(await screen.findAllByText('No changes to save')).not.toHaveLength(0)
    expect(api.change).not.toHaveBeenCalled()
    expect(price.value).toBe('10')
  })

  test('shows a refusal of the API at its field', async () => {
    const { api, block, freeFrom, save } = await renderDelivery()
    api.change.mockReturnValue(
      createRefusal('BAD_USER_INPUT', { freeCourierFrom: 'INVALID' }),
    )

    write(freeFrom, '200')
    save()

    expect(
      await block.findByText(
        'Enter a sum like 10 or 9.50, from 0 to 1,000,000.',
      ),
    ).toBeDefined()
    expect(freeFrom.value).toBe('200')
  })

  test('asks once before leaving with unsaved prices', async () => {
    const { router, price } = await renderDelivery()

    write(price, '11')
    fireEvent.click(screen.getByRole('link', { name: 'Orders' }))
    const question = within(
      await screen.findByRole('dialog', { name: 'Leave without saving?' }),
    )

    fireEvent.click(question.getByRole('button', { name: 'Leave' }))

    await waitFor(() => expect(router.state.location.pathname).toBe('/orders'))
  })

  test('keeps the unsaved contacts when the prices are saved', async () => {
    const { api, price, save } = await renderDelivery()
    const contacts = await findBlock('Contacts')
    const phone = contacts.getByRole<HTMLInputElement>('textbox', {
      name: /Phone/,
    })
    api.change.mockReturnValue({
      data: {
        updateDeliveryPrices: { ...DELIVERY, courierPrice: 1100 },
      },
    })

    write(phone, '555-0199')
    write(price, '11')
    save()

    expect(
      await screen.findAllByText('Delivery prices saved'),
    ).not.toHaveLength(0)
    expect(phone.value).toBe('555-0199')

    fireEvent.click(screen.getByRole('link', { name: 'Orders' }))

    expect(
      await screen.findByRole('dialog', { name: 'Leave without saving?' }),
    ).toBeDefined()
  })
})
