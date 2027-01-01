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
  CONTACTS,
  createRefusal,
  findBlock,
  installDialogStubs,
  installPopoverStubs,
  renderPanel,
  stubShopDetailsApi,
} from '@/tests/utils'

async function renderContacts() {
  const api = stubShopDetailsApi()

  const { router } = renderPanel('/shop-details')
  const block = await findBlock('Contacts')
  const phone = block.getByRole<HTMLInputElement>('textbox', { name: /Phone/ })
  const email = block.getByRole<HTMLInputElement>('textbox', { name: /Email/ })

  function save() {
    fireEvent.click(block.getByRole('button', { name: 'Save contacts' }))
  }

  return { api, router, block, phone, email, save }
}

function write(field: HTMLInputElement, value: string) {
  fireEvent.change(field, { target: { value } })
}

describe('ContactsBlock', () => {
  beforeAll(installDialogStubs)

  beforeAll(installPopoverStubs)

  afterEach(() => {
    cleanup()
    jest.restoreAllMocks()
  })

  test('shows the saved contacts', async () => {
    const { phone, email } = await renderContacts()

    expect(phone.value).toBe('555-0147')
    expect(email.value).toBe('hello@example.com')
  })

  test.each([
    ['', 'Enter a phone.'],
    ['555-CALL', 'Use digits, spaces, +, -, ( and ).'],
    ['5'.repeat(31), 'A phone has up to 30 characters.'],
  ])('refuses the phone %j before sending', async (value, message) => {
    const { api, block, phone, save } = await renderContacts()

    write(phone, value)
    save()

    expect(await block.findByText(message)).toBeDefined()
    expect(api.change).not.toHaveBeenCalled()
  })

  test.each([
    ['', 'Enter an email.'],
    ['hello', 'Enter an email like name@example.com.'],
    ['héllo@example.com', 'Enter an email like name@example.com.'],
    [`${'a'.repeat(250)}@example.com`, 'An email has up to 254 characters.'],
  ])('refuses the email %j before sending', async (value, message) => {
    const { api, block, email, save } = await renderContacts()

    write(email, value)
    save()

    expect(await block.findByText(message)).toBeDefined()
    expect(api.change).not.toHaveBeenCalled()
  })

  test('saves both contacts and keeps what the API answers', async () => {
    const { api, phone, email, save } = await renderContacts()
    api.change.mockReturnValue({
      data: {
        updateShopContacts: {
          ...CONTACTS,
          phone: '555-0199',
          email: 'shop@example.com',
        },
      },
    })

    write(phone, ' 555-0199 ')
    write(email, 'shop@example.com')
    save()

    expect(await screen.findAllByText('Contacts saved')).not.toHaveLength(0)
    expect(phone.value).toBe('555-0199')
    expect(api.change).toHaveBeenCalledWith('UpdateShopContacts', {
      input: { phone: '555-0199', email: 'shop@example.com' },
    })

    save()

    expect(await screen.findAllByText('No changes to save')).not.toHaveLength(0)
    expect(api.change).toHaveBeenCalledTimes(1)
  })

  test('sends nothing when nothing was changed', async () => {
    const { api, phone, save } = await renderContacts()

    write(phone, '555-0147 ')
    save()

    expect(await screen.findAllByText('No changes to save')).not.toHaveLength(0)
    expect(api.change).not.toHaveBeenCalled()
    expect(phone.value).toBe('555-0147')
  })

  test('shows a refusal of the API at its field', async () => {
    const { api, block, phone, save } = await renderContacts()
    api.change.mockReturnValue(
      createRefusal('BAD_USER_INPUT', { phone: 'INVALID' }),
    )

    write(phone, '555-0199')
    save()

    expect(
      await block.findByText('Use digits, spaces, +, -, ( and ).'),
    ).toBeDefined()
    expect(phone.value).toBe('555-0199')
  })

  test('shows any other failure above the button', async () => {
    const { phone, save } = await renderContacts()

    write(phone, '555-0199')
    save()

    expect(
      await screen.findByText('Something went wrong. Try again.'),
    ).toBeDefined()
    expect(phone.value).toBe('555-0199')
  })

  test('asks before leaving with unsaved contacts', async () => {
    const { router, phone } = await renderContacts()

    write(phone, '555-0199')
    fireEvent.click(screen.getByRole('link', { name: 'Orders' }))

    const question = within(
      await screen.findByRole('dialog', { name: 'Leave without saving?' }),
    )

    fireEvent.click(question.getByRole('button', { name: 'Go back' }))

    expect(router.state.location.pathname).toBe('/shop-details')
    expect(phone.value).toBe('555-0199')

    fireEvent.click(screen.getByRole('link', { name: 'Orders' }))
    const again = within(
      await screen.findByRole('dialog', { name: 'Leave without saving?' }),
    )

    fireEvent.click(again.getByRole('button', { name: 'Leave' }))

    await waitFor(() => expect(router.state.location.pathname).toBe('/orders'))
  })
})
