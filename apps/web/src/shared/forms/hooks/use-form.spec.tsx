import { afterEach, describe, expect, jest, test } from '@jest/globals'
import {
  cleanup,
  fireEvent,
  render,
  screen,
  waitFor,
} from '@testing-library/react'
import { FIELD_ERROR_CODE, type FieldErrors } from '@swoosh/shared'
import { Button, Checkbox, Input, PasswordInput } from '@swoosh/ui'
import type { FormOptions, FormValues } from '../types'
import { useForm } from './use-form'

const MESSAGES = {
  name: { REQUIRED: 'Enter a name', TAKEN: 'The name is taken' },
  consent: { REQUIRED: 'Agree first' },
}

function check({ name, consent }: FormValues) {
  const errors: FieldErrors = {}

  if (!name) errors.name = FIELD_ERROR_CODE.REQUIRED

  if (!consent) errors.consent = FIELD_ERROR_CODE.REQUIRED

  return errors
}

function ProbeForm({ send }: Pick<FormOptions, 'send'>) {
  const {
    formRef,
    formAction,
    isSending,
    values,
    fieldMessages,
    failureMessage,
  } = useForm({ messages: MESSAGES, check, send })

  return (
    <form ref={formRef} action={formAction} noValidate>
      <Input
        label="Name"
        name="name"
        defaultValue={values.name}
        error={fieldMessages.name}
      />
      <PasswordInput label="Password" name="password" />
      <Checkbox
        label="Consent"
        name="consent"
        defaultChecked={values.consent === 'on'}
        error={fieldMessages.consent}
      />
      {failureMessage && <p data-testid="failure">{failureMessage}</p>}
      <Button type="submit" isLoading={isSending}>
        Send
      </Button>
    </form>
  )
}

function renderForm() {
  const send = jest.fn<FormOptions['send']>()

  render(<ProbeForm send={send} />)

  return send
}

function getName() {
  return screen.getByRole<HTMLInputElement>('textbox', { name: 'Name' })
}

function getPassword() {
  return screen.getByLabelText<HTMLInputElement>('Password')
}

function getConsent() {
  return screen.getByRole<HTMLInputElement>('checkbox')
}

function type(input: HTMLInputElement, value: string) {
  fireEvent.change(input, { target: { value } })
}

function fillForm() {
  type(getName(), 'Jane')
  type(getPassword(), 'qwerty1235')
  fireEvent.click(getConsent())
}

function submit() {
  fireEvent.click(screen.getByRole('button', { name: 'Send' }))
}

describe('useForm', () => {
  afterEach(cleanup)

  test('sends what was typed', async () => {
    const send = renderForm()
    fillForm()

    submit()

    await waitFor(() =>
      expect(send.mock.calls).toEqual([
        [{ name: 'Jane', password: 'qwerty1235', consent: 'on' }],
      ]),
    )
  })

  test('sends nothing against a rule and goes to the first wrong field', async () => {
    const send = renderForm()
    type(getPassword(), 'qwerty1235')

    submit()

    expect(await screen.findByText('Enter a name')).toBeDefined()
    expect(screen.getByText('Agree first')).toBeDefined()
    expect(document.activeElement).toBe(getName())
    expect(getPassword().value).toBe('')
    expect(send).not.toHaveBeenCalled()
  })

  test('keeps what was typed, but not the password', async () => {
    const send = renderForm()
    send.mockResolvedValue({ code: 'INTERNAL', message: 'Try again.' })
    fillForm()

    submit()

    expect(await screen.findByText('Try again.')).toBeDefined()
    expect(getName().value).toBe('Jane')
    expect(getConsent().checked).toBe(true)
    expect(getPassword().value).toBe('')
  })

  test('shows the errors of the API under their fields, without a common text', async () => {
    const send = renderForm()
    send.mockResolvedValue({
      code: 'VALIDATION_FAILED',
      message: 'Something went wrong.',
      fields: { name: 'TAKEN' },
    })
    fillForm()

    submit()

    expect(await screen.findByText('The name is taken')).toBeDefined()
    expect(screen.queryByTestId('failure')).toBeNull()

    await waitFor(() => expect(document.activeElement).toBe(getName()))
  })

  test('sends once when pressed twice', async () => {
    const send = renderForm()
    send.mockReturnValue(new Promise(() => {}))
    fillForm()

    submit()
    submit()

    await waitFor(() => expect(send).toHaveBeenCalledTimes(1))
    const button = screen.getByRole('button', { name: 'Send' })

    expect(button.getAttribute('aria-disabled')).toBe('true')
  })
})
