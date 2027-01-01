import {
  afterEach,
  beforeAll,
  describe,
  expect,
  jest,
  test,
} from '@jest/globals'
import { act, cleanup, fireEvent, screen } from '@testing-library/react'
import { API_FAILURE_CODE } from '@swoosh/shared'
import { AdminOrdersDocument, UserRole } from '@/shared/graphql/generated'
import { enterGuestView } from '@/shared/session'
import {
  createRefusal,
  createUserAnswer,
  findRow,
  forgetGuestView,
  installPopoverStubs,
  renderPanel,
  stubGuestApi,
  stubOrdersApi,
} from '@/tests/utils'

const BAR_TEXT = /You are looking around as a guest/

function findHeading(name: string) {
  return screen.findByRole('heading', { level: 1, name })
}

function pressViewAsGuest() {
  fireEvent.click(screen.getByRole('button', { name: 'View as guest' }))
}

function refuse(): never {
  throw new Error('The storage is blocked')
}

describe('createRoutes for a guest', () => {
  beforeAll(installPopoverStubs)

  afterEach(async () => {
    cleanup()
    jest.restoreAllMocks()
    await forgetGuestView()
  })

  test('opens the view from the sign-in where the person headed', async () => {
    const api = stubGuestApi()

    const { router } = renderPanel('/orders?sort=oldest')

    await findHeading('Sign in')
    pressViewAsGuest()
    await findRow('10214')

    expect(screen.getByText(BAR_TEXT)).toBeDefined()
    expect(router.state.location.search).toBe('?sort=oldest')
    expect(screen.queryByRole('button', { name: 'Log out' })).toBeNull()
    expect(api.getOperationNames()).not.toContain('AdminOrders')
  })

  test('keeps the view in the tab, also on the sign-in address', async () => {
    stubGuestApi()
    enterGuestView()

    const { router } = renderPanel('/sign-in')

    await screen.findByRole('heading', { level: 1, name: 'Home' })

    expect(router.state.location.pathname).toBe('/')
    expect(screen.getByText(BAR_TEXT)).toBeDefined()
  })

  test('opens the view to a buyer who has no access', async () => {
    const api = stubGuestApi(createUserAnswer(UserRole.USER))

    renderPanel('/orders')

    await findHeading('No access')
    pressViewAsGuest()
    await findRow('10214')

    expect(screen.getByText(BAR_TEXT)).toBeDefined()
    expect(api.getOperationNames()).not.toContain('AdminOrders')
  })

  test('leaves to the sign-in with an empty cache', async () => {
    stubGuestApi()
    enterGuestView()
    const { client, router } = renderPanel('/orders')

    await findRow('10214')
    fireEvent.click(screen.getByRole('button', { name: 'Leave' }))

    expect(await findHeading('Sign in')).toBeDefined()
    expect(router.state.location.pathname).toBe('/sign-in')
    expect(client.extract()).toEqual({})
    expect(sessionStorage.length).toBe(0)
  })

  test('never makes a guest of a member of the staff', async () => {
    stubOrdersApi()
    enterGuestView()

    renderPanel('/orders')

    await findRow('10214')

    expect(screen.queryByText(BAR_TEXT)).toBeNull()
    expect(screen.getByRole('button', { name: 'Log out' })).toBeDefined()
    expect(sessionStorage.length).toBe(0)
  })

  test('sends the staff whose session ends to the sign-in', async () => {
    const api = stubOrdersApi()
    enterGuestView()
    const { client } = renderPanel('/orders')

    await findRow('10214')

    api.answer.mockReturnValue(createRefusal(API_FAILURE_CODE.UNAUTHORIZED))

    await act(async () => {
      await expect(
        client.query({
          query: AdminOrdersDocument,
          variables: { input: {} },
          fetchPolicy: 'network-only',
        }),
      ).rejects.toThrow('Refused')
    })

    expect(await findHeading('Sign in')).toBeDefined()
    expect(screen.queryByText(BAR_TEXT)).toBeNull()
  })

  test('opens the view when the browser blocks its storage', async () => {
    stubGuestApi()
    jest.spyOn(Storage.prototype, 'getItem').mockImplementation(refuse)
    jest.spyOn(Storage.prototype, 'setItem').mockImplementation(refuse)
    jest.spyOn(Storage.prototype, 'removeItem').mockImplementation(refuse)

    renderPanel('/orders')

    await findHeading('Sign in')
    pressViewAsGuest()
    await findRow('10214')

    expect(screen.getByText(BAR_TEXT)).toBeDefined()
  })
})
