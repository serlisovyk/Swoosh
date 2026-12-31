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
import type { UserRole } from '@/shared/graphql/generated'
import { enterGuestView } from '@/shared/session'
import {
  findInput,
  forgetGuestView,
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

async function openProduct(role?: UserRole | null) {
  const api = stubProductPageApi(role)
  const { router } = renderPanel(`/products/${PRODUCT_ID}`)
  await findInput('Name')
  const panel = screen.getByRole('region', { name: 'State' })

  return { api, router, panel }
}

describe('"Duplicate" on the page of a product', () => {
  beforeAll(installDialogStubs)

  beforeAll(installPopoverStubs)

  afterEach(async () => {
    cleanup()
    jest.restoreAllMocks()
    await forgetGuestView()
  })

  test('opens the copy of what is saved', async () => {
    const { router, panel } = await openProduct()
    const link = within(panel).getByRole('link', { name: 'Duplicate' })

    expect(link.getAttribute('href')).toBe(ADDRESS)

    typeInto('Description', 'Typed and not saved.')
    fireEvent.click(link)

    await pressPageButton('Leave')

    await waitFor(() => expect(screen.getByText(NOTE)).toBeDefined())

    expect(router.state.location.search).toBe(`?from=${PRODUCT_ID}`)
    expect(
      screen.getByRole('textbox', { name: /^Description/ }),
    ).toHaveProperty('value', 'A pair for paths.')
  })

  test('is off for a guest, with the reason of the page', async () => {
    enterGuestView()

    const { panel } = await openProduct(null)

    const button = within(panel).getByRole<HTMLButtonElement>('button', {
      name: 'Duplicate',
      description: 'A guest can not change a product.',
    })

    expect(button.disabled).toBe(true)
  })
})
