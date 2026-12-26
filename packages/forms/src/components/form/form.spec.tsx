import { hydrateRoot } from 'react-dom/client'
import { renderToString } from 'react-dom/server.node'
import { afterEach, describe, expect, jest, test } from '@jest/globals'
import {
  act,
  cleanup,
  fireEvent,
  render,
  screen,
  waitFor,
} from '@testing-library/react'
import { findViolations } from '@ui/tests/utils/accessibility'
import {
  getButton,
  getEmail,
  getInput,
  getPassword,
  mockTurnstile,
  press,
  type,
} from '../../tests/utils'
import { FIELD_TYPE } from '../../constants'
import type { OrderValues } from '../../tests/types'
import type { FormItem, FormProps } from '../../types'

const { getResponse, reset, draw } = mockTurnstile()

const { Form } = await import('./form')

type Submit = FormProps<OrderValues>['onSubmit']

const FIELDS: FormItem<OrderValues>[] = [
  { type: FIELD_TYPE.EMAIL, name: 'email', label: 'Email', required: true },
  {
    type: FIELD_TYPE.PASSWORD,
    name: 'password',
    label: 'Password',
    required: true,
  },
  { type: FIELD_TYPE.CONTENT, key: 'note', content: <p>Between the fields</p> },
  { type: FIELD_TYPE.TEXTAREA, name: 'comment', label: 'Comment' },
  { type: FIELD_TYPE.TEXT, name: 'address.city', label: 'City' },
  {
    type: FIELD_TYPE.RADIO,
    name: 'method',
    label: 'Delivery',
    required: true,
    options: [
      { value: 'pickup', label: 'Pickup' },
      { value: 'courier', label: 'Courier' },
    ],
    messages: { REQUIRED: 'Choose a delivery.' },
  },
  {
    type: FIELD_TYPE.CHECKBOX,
    name: 'consent',
    label: (
      <>
        I accept the <a href="/privacy">privacy policy</a>
      </>
    ),
  },
]

function createForm(onSubmit: Submit, props?: Partial<FormProps<OrderValues>>) {
  return (
    <Form
      fields={FIELDS}
      submitLabel="Send"
      onSubmit={onSubmit}
      aria-label="Order"
      {...props}
    />
  )
}

function renderForm(props?: Partial<FormProps<OrderValues>>) {
  const onSubmit = jest.fn<Submit>()
  const { container } = render(createForm(onSubmit, props))

  return { onSubmit, container }
}

async function fill(email = 'jane@example.com', password = 'qwerty1235') {
  type(getEmail(), email)
  type(getPassword(), password)
  fireEvent.click(screen.getByRole('radio', { name: 'Courier' }))
  await press()
}

describe('Form', () => {
  afterEach(() => {
    cleanup()
    reset.mockClear()
    draw.mockClear()
    document.body.innerHTML = ''
  })

  test('sends the values of its fields', async () => {
    const { onSubmit } = renderForm()
    type(getInput('City'), 'Springfield')
    type(getInput('Comment'), 'Call first')
    fireEvent.click(screen.getByRole('checkbox'))

    await fill()

    expect(onSubmit.mock.calls).toEqual([
      [
        {
          email: 'jane@example.com',
          password: 'qwerty1235',
          comment: 'Call first',
          address: { city: 'Springfield' },
          method: 'courier',
          consent: true,
        },
        '',
      ],
    ])
  })

  test('holds the default values', () => {
    renderForm({
      defaultValues: { email: 'jane@example.com', method: 'pickup' },
    })

    expect(getEmail().value).toBe('jane@example.com')
    expect(getInput('Pickup').checked).toBe(true)
  })

  test('tells a password manager what a field holds', () => {
    render(
      <Form
        fields={[
          {
            type: FIELD_TYPE.EMAIL,
            name: 'email',
            label: 'Email',
            autoComplete: 'username',
            placeholder: 'Enter your email',
          },
        ]}
        submitLabel="Send"
        onSubmit={jest.fn<Submit>()}
      />,
    )

    const email = screen.getByPlaceholderText('Enter your email')

    expect(email.getAttribute('autocomplete')).toBe('username')
  })

  test('puts markup where it stands in the list', () => {
    renderForm()

    const note = screen.getByText('Between the fields')

    expect(note.previousElementSibling?.contains(getPassword())).toBe(true)
  })

  test('sends nothing wrong and focuses the first such field', async () => {
    const { onSubmit } = renderForm()
    type(getEmail(), 'jane')

    await press()

    expect(
      screen.getByText('Enter a correct email, such as jane@example.com.'),
    ).toBeDefined()
    expect(screen.getByText('Enter your password.')).toBeDefined()
    expect(screen.getByText('Choose a delivery.')).toBeDefined()

    await waitFor(() => expect(document.activeElement).toBe(getEmail()))

    expect(onSubmit).not.toHaveBeenCalled()
  })

  test('focuses a choice that is missing', async () => {
    renderForm()
    type(getEmail(), 'jane@example.com')
    type(getPassword(), 'qwerty1235')

    await press()

    await waitFor(() => expect(document.activeElement).toBe(getInput('Pickup')))
  })

  test('keeps an error until the next submit', async () => {
    renderForm()
    await press()

    type(getEmail(), 'jane@example.com')

    expect(screen.getByText('Enter your email.')).toBeDefined()

    await press()

    expect(screen.queryByText('Enter your email.')).toBeNull()
  })

  test('keeps a password after an error it finds itself', async () => {
    renderForm()

    await fill('jane', 'qwerty1235')

    expect(getPassword().value).toBe('qwerty1235')
  })

  test('clears a password after it was sent', async () => {
    renderForm()

    await fill()

    expect(getPassword().value).toBe('')
    expect(getEmail().value).toBe('jane@example.com')
  })

  test('shows the errors of a refusal under their fields', async () => {
    const { onSubmit } = renderForm()
    onSubmit.mockResolvedValue({
      message: 'Check the form.',
      fields: { 'address.city': 'TOO_LONG', email: 'TAKEN' },
    })

    await fill()

    expect(
      screen.getByText('An account with this email already exists.'),
    ).toBeDefined()
    expect(screen.getByText('Check this field.')).toBeDefined()
    expect(screen.queryByText('Check the form.')).toBeNull()

    await waitFor(() => expect(document.activeElement).toBe(getEmail()))
  })

  test.each([
    ['of no field', undefined],
    ['that names only fields it does not have', { token: 'INVALID' as const }],
  ])('announces a refusal %s', async (_name, fields) => {
    const { onSubmit } = renderForm()
    onSubmit.mockResolvedValue({ message: 'Try again later.', fields })

    await fill()

    expect(screen.getByRole('alert').textContent).toBe('Try again later.')
  })

  test('keeps what was typed after a refusal, not a password', async () => {
    const { onSubmit } = renderForm()
    onSubmit.mockResolvedValue({ message: 'Try again later.' })

    await fill()

    expect(getEmail().value).toBe('jane@example.com')
    expect(getInput('Courier').checked).toBe(true)
    expect(getPassword().value).toBe('')
  })

  test('shows an error of a refusal under a password it clears', async () => {
    const { onSubmit } = renderForm()
    onSubmit.mockResolvedValue({
      message: 'Check the form.',
      fields: { password: 'TOO_SHORT' },
    })

    await fill()

    expect(
      screen.getByText('A password has at least 6 characters.'),
    ).toBeDefined()
    expect(getPassword().value).toBe('')
  })

  test('forgets a refusal at the next submit', async () => {
    const { onSubmit } = renderForm()
    onSubmit.mockResolvedValueOnce({ message: 'Try again later.' })
    await fill()

    await press()

    expect(screen.queryByText('Try again later.')).toBeNull()
  })

  test('sends once while it is being sent', async () => {
    const { onSubmit } = renderForm()
    onSubmit.mockReturnValue(new Promise(() => {}))

    await fill()
    await press()

    expect(getButton().getAttribute('aria-busy')).toBe('true')
    expect(onSubmit).toHaveBeenCalledTimes(1)
  })

  test('has no captcha without the key of the site', () => {
    renderForm()

    expect(draw).not.toHaveBeenCalled()
  })

  test('sends the token of the captcha', async () => {
    const { onSubmit } = renderForm({ captchaSiteKey: 'test-site-key' })

    await fill()

    expect(draw.mock.lastCall?.[0].siteKey).toBe('test-site-key')
    expect(onSubmit.mock.lastCall?.[1]).toBe('token-1')
    expect(reset).not.toHaveBeenCalled()
  })

  test('sends nothing before the captcha has passed', async () => {
    const { onSubmit } = renderForm({ captchaSiteKey: 'test-site-key' })
    getResponse.mockReturnValueOnce(undefined)

    await fill()

    expect(screen.getByRole('alert').textContent).toContain(
      'has not passed yet',
    )
    expect(getPassword().value).toBe('qwerty1235')
    expect(onSubmit).not.toHaveBeenCalled()
  })

  test('takes a new token after a refusal', async () => {
    const { onSubmit } = renderForm({ captchaSiteKey: 'test-site-key' })
    onSubmit.mockResolvedValue({ message: 'Try again later.' })

    await fill()

    expect(reset).toHaveBeenCalledTimes(1)
  })

  test('cannot be sent before the page comes alive', () => {
    document.body.innerHTML = renderToString(createForm(jest.fn<Submit>()))

    expect(getButton().disabled).toBe(true)
    expect(screen.getByRole('form').getAttribute('method')).toBe('post')
  })

  test('sends what was typed before the page came alive', async () => {
    const onSubmit = jest.fn<Submit>()
    const container = document.body.appendChild(document.createElement('div'))
    container.innerHTML = renderToString(createForm(onSubmit))
    getEmail().value = 'jane@example.com'
    getPassword().value = 'qwerty1235'

    await act(async () => void hydrateRoot(container, createForm(onSubmit)))

    fireEvent.click(getInput('Pickup'))
    await press()

    expect(getButton().disabled).toBe(false)
    expect(onSubmit.mock.lastCall?.[0]).toMatchObject({
      email: 'jane@example.com',
      password: 'qwerty1235',
    })
  })

  test('requires a rating and sends the chosen number of stars', async () => {
    const onSubmit =
      jest.fn<(values: { rating: string }) => Promise<undefined>>()

    render(
      <Form
        fields={[
          {
            type: FIELD_TYPE.RATING,
            name: 'rating',
            label: 'Your rating',
            required: true,
          },
        ]}
        submitLabel="Send"
        onSubmit={onSubmit}
      />,
    )

    await press()

    expect(screen.getByRole('alert').textContent).toBe('Choose a rating.')
    expect(onSubmit).not.toHaveBeenCalled()

    fireEvent.click(screen.getByRole('radio', { name: '4 stars' }))
    await press()

    expect(onSubmit.mock.lastCall?.[0]).toEqual({ rating: '4' })
  })

  test('has no accessibility violations, also with errors', async () => {
    const { container } = renderForm()

    const before = await findViolations(container)

    await press()

    const after = await findViolations(container)

    expect([before, after]).toEqual([[], []])
  })
})
