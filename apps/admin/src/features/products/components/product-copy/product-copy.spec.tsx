import {
  afterEach,
  beforeAll,
  describe,
  expect,
  jest,
  test,
} from '@jest/globals'
import { cleanup, fireEvent, screen, waitFor } from '@testing-library/react'
import { UserRole } from '@/shared/graphql/generated'
import { enterGuestView } from '@/shared/session'
import {
  createProductAnswer,
  createRefusal,
  createSavedPhoto,
  findInput,
  forgetGuestView,
  getInput,
  installDialogStubs,
  installPopoverStubs,
  pressPageButton,
  renderPanel,
  stubProductPageApi,
  typeInto,
} from '@/tests/utils'

const PRODUCT_ID = '0193a3a0-0000-7000-8000-000000000001'
const ADDRESS = `/products/new?from=${PRODUCT_ID}`
const NOTE =
  'This is a copy of Trail Runner. Give it a name of its own: the address follows it.'
const QUESTION = 'Leave without saving?'
const SOURCE = {
  oldPrice: 15_900,
  isNew: true,
  isHit: true,
  isWithdrawn: false,
  publishedAt: '2026-12-01T10:00:00.000Z',
  material: 'Mesh',
  country: 'Atlantis',
  releaseYear: 2026,
  photos: [createSavedPhoto('trail')],
}

async function openCopy(role?: UserRole | null) {
  const api = stubProductPageApi(role)
  api.product.mockReturnValue(createProductAnswer('adminProduct', SOURCE))
  const { router } = renderPanel(ADDRESS)
  await findInput('Name')

  return { api, router }
}

function leaveForCategories(
  router: Awaited<ReturnType<typeof openCopy>>['router'],
) {
  void router.navigate('/categories')
}

describe('The form of a copy', () => {
  beforeAll(installDialogStubs)

  beforeAll(installPopoverStubs)

  afterEach(async () => {
    cleanup()
    jest.restoreAllMocks()
    await forgetGuestView()
  })

  test('is filled, says whose copy it is and waits for a name', async () => {
    const { api } = await openCopy()

    expect(api.product).toHaveBeenCalledWith({ id: PRODUCT_ID })
    expect(
      screen.getByRole('heading', { level: 1, name: 'New product' }),
    ).toBeDefined()
    expect(screen.getByText(NOTE)).toBeDefined()
    expect(document.activeElement).toBe(getInput('Name'))
    expect(getInput('Name').value).toBe('Trail Runner')
    expect(getInput('Address').value).toBe('')
    expect(screen.getByText('Not created yet')).toBeDefined()
    expect(
      screen.getByText('Create the draft first, then add photos here.'),
    ).toBeDefined()
    expect(
      screen.getByText('Create the draft first, then add pairs here.'),
    ).toBeDefined()
    expect(screen.queryByRole('button', { name: 'Print' })).toBeNull()
    expect(screen.queryByRole('link', { name: 'Duplicate' })).toBeNull()
  })

  test('creates a draft of its own and leaves the source alone', async () => {
    const { api } = await openCopy()
    api.create.mockReturnValue(createProductAnswer('createProduct'))

    typeInto('Name', 'Road Runner')
    await pressPageButton('Create draft')

    expect(api.create).toHaveBeenCalledWith({
      input: {
        name: 'Road Runner',
        slug: 'road-runner',
        description: 'A pair for paths.',
        categoryId: 'category-running',
        gender: 'UNISEX',
        price: 12_990,
        oldPrice: 15_900,
        isNew: true,
        isHit: true,
        colors: [
          { id: null, name: 'Black', hex: '#000000', sizes: [40, 41] },
          { id: null, name: 'Sand', hex: '#d8c7a3', sizes: [42.5] },
        ],
        material: 'Mesh',
        country: 'Atlantis',
        releaseYear: 2026,
      },
    })
    expect(api.update).not.toHaveBeenCalled()
  })

  test('is not created with the name of the source', async () => {
    const { api } = await openCopy()

    await pressPageButton('Create draft')

    expect(document.activeElement).toBe(getInput('Address'))
    expect(api.create).not.toHaveBeenCalled()
  })

  test('is left without a question while nothing was changed', async () => {
    const { router } = await openCopy()

    leaveForCategories(router)

    await waitFor(() =>
      expect(router.state.location.pathname).toBe('/categories'),
    )
  })

  test('asks before a changed copy is left', async () => {
    const { router } = await openCopy()
    typeInto('Name', 'Road Runner')

    leaveForCategories(router)

    expect(await screen.findByRole('dialog', { name: QUESTION })).toBeDefined()
    expect(router.state.location.pathname).toBe('/products/new')
  })

  test('says that there is no such source', async () => {
    const api = stubProductPageApi()
    api.product.mockReturnValue(createRefusal('NOT_FOUND'))

    renderPanel(ADDRESS)

    expect(
      await screen.findByRole('heading', { name: 'Product not found' }),
    ).toBeDefined()
    expect(
      screen.getByRole('link', { name: 'Go to products' }).getAttribute('href'),
    ).toBe('/products')
  })

  test('offers a retry when the source does not load', async () => {
    const api = stubProductPageApi()
    api.product.mockReturnValueOnce(new TypeError('Failed to fetch'))
    renderPanel(ADDRESS)
    const retry = await screen.findByRole('button', { name: 'Try again' })

    fireEvent.click(retry)

    expect((await findInput('Name')).value).toBe('Trail Runner')
  })

  test('is switched off for a guest', async () => {
    enterGuestView()

    await openCopy(null)

    expect(getInput('Name').value).toBe('Trail Runner')
    expect(getInput('Name').disabled).toBe(true)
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
})
