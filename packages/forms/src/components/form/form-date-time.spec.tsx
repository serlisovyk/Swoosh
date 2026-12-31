import { afterEach, describe, expect, jest, test } from '@jest/globals'
import { cleanup, render, screen } from '@testing-library/react'
import { getInput, mockTurnstile, press, type } from '../../tests/utils'
import { FIELD_TYPE } from '../../constants'
import type { EventValues } from '../../tests/types'
import type { FormItem, FormProps } from '../../types'

mockTurnstile()

const { Form } = await import('./form')

type Submit = FormProps<EventValues>['onSubmit']

const FIELDS: FormItem<EventValues>[] = [
  { type: FIELD_TYPE.DATE_TIME, name: 'startsAt', label: 'Starts' },
]

function renderForm(startsAt = '') {
  const onSubmit = jest.fn<Submit>()

  render(
    <Form
      fields={FIELDS}
      defaultValues={{ startsAt }}
      submitLabel="Send"
      onSubmit={onSubmit}
    />,
  )

  const input = getInput('Starts')

  return { onSubmit, input }
}

describe('A field of a date with a time', () => {
  afterEach(cleanup)

  test('is the native one of the browser', () => {
    const { input } = renderForm('2027-01-15T18:00')

    expect(input.type).toBe('datetime-local')
    expect(input.value).toBe('2027-01-15T18:00')
  })

  test('sends what was chosen', async () => {
    const { onSubmit, input } = renderForm()
    type(input, '2027-01-15T18:00')

    await press()

    expect(onSubmit.mock.lastCall?.[0]).toEqual({
      startsAt: '2027-01-15T18:00',
    })
  })

  test('sends an empty text when it was left empty', async () => {
    const { onSubmit } = renderForm()

    await press()

    expect(onSubmit.mock.lastCall?.[0]).toEqual({ startsAt: '' })
  })

  test('refuses a date that was typed in part', async () => {
    const { onSubmit, input } = renderForm()
    Object.defineProperty(input, 'validity', { value: { badInput: true } })

    await press()

    expect(screen.getByRole('alert').textContent).toBe(
      'Enter both the date and the time.',
    )
    expect(document.activeElement).toBe(input)
    expect(onSubmit).not.toHaveBeenCalled()
  })
})
