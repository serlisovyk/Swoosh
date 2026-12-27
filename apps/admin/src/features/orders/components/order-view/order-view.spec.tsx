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
  createOrderAnswer,
  createRefusal,
  findRow,
  installPopoverStubs,
  renderPanel,
  stubOrderApi,
} from '@/tests/utils'

function findHeading(name: string) {
  return screen.findByRole('heading', { level: 1, name })
}

function getBackLink() {
  return screen.getByRole('link', { name: 'Back to orders' })
}

async function openFromList(address: string) {
  const { router } = renderPanel(address)
  const row = await findRow('10214')

  fireEvent.click(within(row).getByRole('link', { name: '10214' }))
  await findHeading('Order 10214')

  return router
}

describe('OrderView', () => {
  beforeAll(installPopoverStubs)

  afterEach(() => {
    cleanup()
    jest.restoreAllMocks()
  })

  test('is opened by the number of a row', async () => {
    const api = stubOrderApi()

    renderPanel('/orders')

    const row = await findRow('10214')
    const link = within(row).getByRole('link')

    expect(link.textContent).toBe('10214')
    expect(link.getAttribute('href')).toBe('/orders/order-10214')

    fireEvent.click(link)

    expect(await findHeading('Order 10214')).toBeDefined()
    expect(document.title).toBe('Order 10214 | Swoosh Store')
    expect(api.order).toHaveBeenCalledWith({ id: 'order-10214' })
    expect(
      screen.getByRole('link', { name: 'Orders' }).getAttribute('aria-current'),
    ).toBe('page')
  })

  test('leads back to the list it was opened from', async () => {
    stubOrderApi()

    const router = await openFromList(
      '/orders?status=processing&search=anna&page=1',
    )

    expect(getBackLink().getAttribute('href')).toBe(
      '/orders?status=processing&search=anna&page=1',
    )

    fireEvent.click(getBackLink())

    await findRow('10214')

    expect(router.state.location.search).toBe(
      '?status=processing&search=anna&page=1',
    )
  })

  test('leads to the whole list when opened by its address', async () => {
    stubOrderApi()

    renderPanel('/orders/order-10214')

    await findHeading('Order 10214')

    expect(getBackLink().getAttribute('href')).toBe('/orders')
  })

  test('asks again when opened again and shows what was read', async () => {
    const api = stubOrderApi()
    await openFromList('/orders')

    fireEvent.click(getBackLink())
    api.order.mockReturnValue(createOrderAnswer({ status: 'COMPLETED' }))

    const row = await findRow('10214')

    fireEvent.click(within(row).getByRole('link', { name: '10214' }))

    expect(
      screen.getByRole('heading', { level: 1, name: 'Order 10214' }),
    ).toBeDefined()
    expect(
      await within(screen.getByRole('main')).findByText('Completed'),
    ).toBeDefined()
    expect(api.order).toHaveBeenCalledTimes(2)
  })

  test('shows a skeleton under the way back first', async () => {
    const api = stubOrderApi()
    api.order.mockReturnValue(new Promise(() => {}))

    renderPanel('/orders/order-10214')

    const skeleton = await screen.findByRole('region', { name: 'Loading' })

    expect(skeleton.getAttribute('aria-busy')).toBe('true')
    expect(getBackLink()).toBeDefined()
  })

  test.each(['NOT_FOUND', 'BAD_REQUEST'])(
    'says that the order is not found on %s',
    async (code) => {
      stubOrderApi(createRefusal(code))

      renderPanel('/orders/10001')

      expect(await findHeading('Order not found')).toBeDefined()
      expect(
        screen.getByRole('link', { name: 'Go to orders' }).getAttribute('href'),
      ).toBe('/orders')
      expect(screen.getByRole('navigation', { name: 'Sections' })).toBeDefined()
    },
  )

  test('offers another try after a failure and moves the focus', async () => {
    const api = stubOrderApi(new Error('Network is down'))

    renderPanel('/orders/order-10214')

    expect(
      await screen.findByText(
        'The shop cannot be reached. Check the connection and retry.',
      ),
    ).toBeDefined()
    expect(getBackLink()).toBeDefined()

    api.order.mockReturnValue(createOrderAnswer())
    fireEvent.click(screen.getByRole('button', { name: 'Try again' }))

    expect(await findHeading('Order 10214')).toBeDefined()

    await waitFor(() =>
      expect(document.activeElement?.contains(getBackLink())).toBe(true),
    )
  })
})
