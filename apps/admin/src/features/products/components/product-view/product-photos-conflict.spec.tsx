import {
  afterEach,
  beforeAll,
  describe,
  expect,
  jest,
  test,
} from '@jest/globals'
import {
  act,
  cleanup,
  fireEvent,
  screen,
  waitFor,
} from '@testing-library/react'
import {
  createProductAnswer,
  createRefusal,
  createSavedPhoto,
  findInput,
  getDescriptions,
  installDialogStubs,
  installPopoverStubs,
  pressPageButton,
  renderPanel,
  stubPreviews,
  stubProductPageApi,
  typeInto,
} from '@/tests/utils'

const PRODUCT_ID = '0193a3a0-0000-7000-8000-000000000001'
const CHANGED = createRefusal('BAD_USER_INPUT', { version: 'CHANGED' })
const THREE = ['side', 'top', 'sole'].map((name) => createSavedPhoto(name))

async function meetConflict() {
  stubPreviews()

  const api = stubProductPageApi()

  api.product.mockReturnValueOnce(
    createProductAnswer('adminProduct', { photos: THREE }),
  )
  api.product.mockReturnValue(
    createProductAnswer('adminProduct', {
      version: 2,
      photos: [createSavedPhoto('theirs')],
    }),
  )
  api.update.mockReturnValueOnce(CHANGED)
  api.update.mockReturnValue(
    createProductAnswer('updateProduct', { photos: THREE, version: 3 }),
  )
  renderPanel(`/products/${PRODUCT_ID}`)
  await findInput('Name')

  return api
}

async function press(name: string) {
  const button = screen.getByRole('button', { name })

  await act(async () => void fireEvent.click(button))
}

function toSaved(...names: string[]) {
  return names.map((fileId) => ({ fileId, alt: fileId }))
}

describe('Two people who change the photos of one product', () => {
  beforeAll(installDialogStubs)

  beforeAll(installPopoverStubs)

  afterEach(() => {
    cleanup()
    jest.restoreAllMocks()
  })

  test('replaces the whole list with a changed one', async () => {
    const api = await meetConflict()
    await press('Move photo 1 down')
    await pressPageButton('Save draft')

    await pressPageButton('Save mine anyway')

    expect(api.update).toHaveBeenLastCalledWith({
      id: PRODUCT_ID,
      input: { version: 2, photos: toSaved('top', 'side', 'sole') },
    })
  })

  test('takes the list of the other person with an unchanged one', async () => {
    const api = await meetConflict()
    api.update.mockReturnValue(
      createProductAnswer('updateProduct', {
        version: 3,
        photos: [createSavedPhoto('theirs')],
      }),
    )
    typeInto('Name', 'Road Runner')
    await pressPageButton('Save draft')

    await pressPageButton('Save mine anyway')

    expect(api.update).toHaveBeenLastCalledWith({
      id: PRODUCT_ID,
      input: { name: 'Road Runner', version: 2 },
    })
    expect(getDescriptions()).toEqual(['theirs'])
  })

  test('drops the changed list for the new version', async () => {
    await meetConflict()
    await press('Move photo 1 down')
    await pressPageButton('Save draft')

    await pressPageButton('Show the new version')

    await waitFor(() => expect(getDescriptions()).toEqual(['theirs']))
  })
})
