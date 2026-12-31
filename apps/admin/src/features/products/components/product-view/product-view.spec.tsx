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
import { UserRole } from '@/shared/graphql/generated'
import { enterGuestView } from '@/shared/session'
import {
  confirmDialog,
  createDetailsColor,
  createProductAnswer,
  createSavedPhoto,
  createRefusal,
  findInput,
  forgetGuestView,
  getDialog,
  getInput,
  installDialogStubs,
  installPopoverStubs,
  pressPageButton,
  renderPanel,
  stubProductPageApi,
  typeInto,
} from '@/tests/utils'

const PRODUCT_ID = '0193a3a0-0000-7000-8000-000000000001'
const ADDRESS = `/products/${PRODUCT_ID}`
const PUBLISHED = {
  publishedAt: '2026-12-01T10:00:00.000Z',
  isWithdrawn: false,
}

async function openProduct(changes = {}, role?: UserRole | null) {
  const api = stubProductPageApi(role)
  api.product.mockReturnValue(createProductAnswer('adminProduct', changes))
  renderPanel(ADDRESS)
  await findInput('Name')

  return api
}

function getButtonNames() {
  const panel = screen.getByRole('region', { name: 'State' })

  return within(panel)
    .queryAllByRole('button')
    .map(({ textContent }) => textContent)
}

describe('The page of a product', () => {
  beforeAll(installDialogStubs)

  beforeAll(installPopoverStubs)

  afterEach(async () => {
    cleanup()
    jest.restoreAllMocks()
    await forgetGuestView()
  })

  test('fills the form with the product', async () => {
    const api = await openProduct()

    expect(api.product).toHaveBeenCalledWith({ id: PRODUCT_ID })
    expect(
      screen.getByRole('heading', { level: 1, name: 'Trail Runner' }),
    ).toBeDefined()
    expect(getInput('Price, $').value).toBe('129.90')
    expect(getInput('Sizes of color 2').value).toBe('42.5')
    expect(screen.getByText('Draft')).toBeDefined()
    expect(screen.queryByRole('link', { name: 'Open on the site' })).toBeNull()
  })

  test.each([
    [
      'a draft',
      {},
      ['Publish', 'Save draft', 'Print'],
      'Buyers do not see a draft.',
    ],
    [
      'a product on sale',
      PUBLISHED,
      ['Save changes', 'Take off sale', 'Print'],
      'The site shows a change within a few minutes.',
    ],
    [
      'a withdrawn product',
      { publishedAt: PUBLISHED.publishedAt },
      ['Put back on sale', 'Save changes', 'Print'],
      'The site shows a change within a few minutes.',
    ],
  ])('offers for %s its buttons', async (_name, changes, names, note) => {
    await openProduct(changes)

    expect(getButtonNames()).toEqual(names)
    expect(screen.getByText(note)).toBeDefined()
  })

  test('links to the site and warns about a changed address', async () => {
    await openProduct(PUBLISHED)

    const link = screen.getByRole('link', { name: 'Open on the site' })

    expect(link.getAttribute('href')).toBe(
      'http://localhost:3100/products/trail-runner',
    )

    typeInto('Address', 'trail')

    expect(
      screen.getByText('Links to the old address will stop working.'),
    ).toBeDefined()
  })

  test('sends only the changed fields with the version', async () => {
    const api = await openProduct(PUBLISHED)
    api.update.mockReturnValue(
      createProductAnswer('updateProduct', {
        ...PUBLISHED,
        price: 9900,
        version: 2,
      }),
    )
    typeInto('Price, $', '99')

    await pressPageButton('Save changes')

    expect(api.update).toHaveBeenCalledWith({
      id: PRODUCT_ID,
      input: { price: 9900, version: 1 },
    })
    expect(getInput('Price, $').value).toBe('99')
  })

  test('sends nothing when nothing was changed', async () => {
    const api = await openProduct(PUBLISHED)

    await pressPageButton('Save changes')

    expect(screen.getAllByText('No changes to save')[0]).toBeDefined()
    expect(api.update).not.toHaveBeenCalled()
  })

  test('saves again with the version that taking off sale gave', async () => {
    const api = await openProduct(PUBLISHED)
    const withdrawn = {
      publishedAt: PUBLISHED.publishedAt,
      isWithdrawn: true,
    }
    api.update.mockReturnValueOnce(
      createProductAnswer('updateProduct', { ...withdrawn, version: 2 }),
    )
    api.update.mockReturnValue(
      createProductAnswer('updateProduct', {
        ...withdrawn,
        price: 9900,
        version: 3,
      }),
    )
    await pressPageButton('Take off sale')
    typeInto('Price, $', '99')

    await pressPageButton('Save changes')

    expect(api.update).toHaveBeenLastCalledWith({
      id: PRODUCT_ID,
      input: { price: 9900, version: 2 },
    })
  })

  test('asks before it publishes without a photo', async () => {
    const api = await openProduct()
    api.update.mockReturnValue(
      createProductAnswer('updateProduct', { ...PUBLISHED, version: 2 }),
    )

    await pressPageButton('Publish')

    const dialog = getDialog('Publish without photos?')

    expect(
      within(dialog).getByText(
        "This product has no photos. The site will show 'No photo'.",
      ),
    ).toBeDefined()
    expect(within(dialog).queryByText('This can not be undone.')).toBeNull()
    expect(api.update).not.toHaveBeenCalled()

    confirmDialog(dialog, 'Publish')

    await screen.findByRole('button', { name: 'Take off sale' })

    expect(api.update).toHaveBeenCalledWith({
      id: PRODUCT_ID,
      input: { isWithdrawn: false, version: 1 },
    })
    expect(document.activeElement?.textContent).toBe('On sale')
  })

  test('publishes nothing when the question is answered with no', async () => {
    const api = await openProduct()
    await pressPageButton('Publish')

    confirmDialog(getDialog('Publish without photos?'), 'Go back')

    await waitFor(() => expect(screen.queryByRole('dialog')).toBeNull())

    expect(api.update).not.toHaveBeenCalled()
  })

  test('publishes at once with a ready photo', async () => {
    const api = await openProduct({
      photos: [createSavedPhoto('trail')],
    })
    api.update.mockReturnValue(
      createProductAnswer('updateProduct', { ...PUBLISHED, version: 2 }),
    )

    await pressPageButton('Publish')

    expect(api.update).toHaveBeenCalledTimes(1)
  })

  test('takes off sale and keeps what was typed', async () => {
    const api = await openProduct(PUBLISHED)
    api.update.mockReturnValue(
      createProductAnswer('updateProduct', {
        publishedAt: PUBLISHED.publishedAt,
        isWithdrawn: true,
        version: 2,
      }),
    )
    typeInto('Name', '')

    await pressPageButton('Take off sale')

    expect(api.update).toHaveBeenCalledWith({
      id: PRODUCT_ID,
      input: { isWithdrawn: true },
    })
    expect(await screen.findByText('Withdrawn')).toBeDefined()
    expect(getInput('Name').value).toBe('')
    expect(document.activeElement?.textContent).toBe('Withdrawn')
  })

  test('does not remove a color or a size with pairs', async () => {
    const api = await openProduct({
      colors: [
        createDetailsColor('Black', '#000000', [
          [40, 2],
          [41, 1],
        ]),
        createDetailsColor('Sand', '#d8c7a3', [[42, 0]]),
      ],
    })

    const remove = screen.getByRole<HTMLButtonElement>('button', {
      name: 'Remove Black',
      description: '40 and 41 have pairs in stock and can not be removed',
    })

    expect(remove.disabled).toBe(true)

    typeInto('Sizes of color 1', '40')
    await pressPageButton('Save draft')

    expect(
      screen.getByText('41 has pairs in stock and can not be removed'),
    ).toBeDefined()
    expect(api.update).not.toHaveBeenCalled()
  })

  test('reads the stock anew when the API refuses a size', async () => {
    const api = await openProduct()
    api.update.mockReturnValue(
      createRefusal('BAD_USER_INPUT', { colors: 'INVALID' }),
    )
    api.stock.mockReturnValue({
      data: {
        adminProduct: {
          __typename: 'Product',
          id: PRODUCT_ID,
          colors: [
            createDetailsColor('Black', '#000000', [
              [40, 3],
              [41, 0],
            ]),
          ],
        },
      },
    })
    typeInto('Sizes of color 1', '41')

    await pressPageButton('Save draft')

    expect(api.stock).toHaveBeenCalledWith({ id: PRODUCT_ID })
    expect(
      await screen.findByText(
        'The stock changed meanwhile. Check the colors and sizes and save again.',
      ),
    ).toBeDefined()
  })

  test('shows the stock of the product', async () => {
    await openProduct()

    const stock = screen.getByRole('form', { name: 'Stock of Trail Runner' })

    expect(
      within(stock).getByText(
        'Add or take off pairs, then save them with "Save stock".',
      ),
    ).toBeDefined()
  })

  test('lets a guest look but not change', async () => {
    enterGuestView()

    await openProduct(PUBLISHED, null)

    const takeOff = screen.getByRole<HTMLButtonElement>('button', {
      name: 'Take off sale',
    })

    expect(getInput('Name').disabled).toBe(true)
    expect(takeOff.disabled).toBe(true)
    expect(screen.getByText('A guest can not change a product.')).toBeDefined()
  })

  test('is closed to a manager', async () => {
    const api = stubProductPageApi(UserRole.MANAGER)

    renderPanel(ADDRESS)

    expect(
      await screen.findByText('This section is for administrators only.'),
    ).toBeDefined()
    expect(api.product).not.toHaveBeenCalled()
  })

  test.each(['NOT_FOUND', 'BAD_REQUEST'])(
    'says that there is no such product on %s',
    async (code) => {
      const api = stubProductPageApi()
      api.product.mockReturnValue(createRefusal(code))

      renderPanel(ADDRESS)

      expect(
        await screen.findByRole('heading', { name: 'Product not found' }),
      ).toBeDefined()

      const link = screen.getByRole('link', { name: 'Go to products' })

      expect(link.getAttribute('href')).toBe('/products')
    },
  )

  test('offers a retry when the product does not load', async () => {
    const api = stubProductPageApi()
    api.product.mockReturnValueOnce(new TypeError('Failed to fetch'))
    renderPanel(ADDRESS)
    const retry = await screen.findByRole('button', { name: 'Try again' })

    fireEvent.click(retry)

    expect((await findInput('Name')).value).toBe('Trail Runner')
  })
})
