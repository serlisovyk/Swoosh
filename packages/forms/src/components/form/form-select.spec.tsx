import {
  afterEach,
  beforeEach,
  describe,
  expect,
  jest,
  test,
} from '@jest/globals'
import { cleanup, fireEvent, render, screen } from '@testing-library/react'
import { findViolations } from '@ui/tests/utils/accessibility'
import { installPopoverStubs } from '@ui/tests/utils/popover'
import { installScrollStubs } from '@ui/tests/utils/scroll'
import { getInput, mockTurnstile, press, type } from '../../tests/utils'
import { FIELD_TYPE } from '../../constants'
import type { ShoeValues } from '../../tests/types'
import type { FormItem, FormProps } from '../../types'

mockTurnstile()

const { Form } = await import('./form')

type Submit = FormProps<ShoeValues>['onSubmit']

const FIELDS: FormItem<ShoeValues>[] = [
  {
    type: FIELD_TYPE.SELECT,
    name: 'gender',
    label: 'Gender',
    placeholder: 'Choose',
    required: true,
    options: [
      { value: 'men', label: 'Men' },
      { value: 'women', label: 'Women' },
    ],
    messages: { REQUIRED: 'Choose a gender.' },
  },
  {
    type: FIELD_TYPE.COLOR,
    name: 'shade',
    label: 'Shade',
    'aria-label': 'Shade of the laces',
  },
]

function renderForm(defaultValues: ShoeValues) {
  const onSubmit = jest.fn<Submit>()

  const { container } = render(
    <Form
      fields={FIELDS}
      defaultValues={defaultValues}
      submitLabel="Send"
      onSubmit={onSubmit}
    />,
  )

  const gender = screen.getByRole('combobox', { name: 'Gender' })

  return { onSubmit, gender, container }
}

function choose(name: string) {
  fireEvent.click(screen.getByRole('combobox', { name: 'Gender' }))
  fireEvent.click(screen.getByRole('option', { name }))
}

describe('A select and a color of a form', () => {
  beforeEach(() => {
    installPopoverStubs()
    installScrollStubs()
  })

  afterEach(cleanup)

  test('send what was chosen', async () => {
    const { onSubmit, gender } = renderForm({ gender: '', shade: '#000000' })

    expect(gender.textContent).toBe('Choose')

    choose('Women')
    type(getInput('Shade of the laces'), '#d8c7a3')

    await press()

    expect(gender.textContent).toBe('Women')
    expect(onSubmit.mock.lastCall?.[0]).toEqual({
      gender: 'women',
      shade: '#d8c7a3',
    })
  })

  test('start with the default values', () => {
    const { gender } = renderForm({ gender: 'men', shade: '#d8c7a3' })

    expect(gender.textContent).toBe('Men')
    expect(getInput('Shade of the laces').value).toBe('#d8c7a3')
  })

  test('show what is wrong with a choice and focus it', async () => {
    const { onSubmit, gender } = renderForm({ gender: '', shade: '#000000' })

    await press()

    expect(screen.getByRole('alert').textContent).toBe('Choose a gender.')
    expect(gender.getAttribute('aria-invalid')).toBe('true')
    expect(document.activeElement).toBe(gender)
    expect(onSubmit).not.toHaveBeenCalled()
  })

  test('show a refusal of the API at the select', async () => {
    const { onSubmit, gender } = renderForm({ gender: 'men', shade: '#000000' })

    onSubmit.mockResolvedValue({
      message: 'Refused',
      fields: { gender: 'INVALID' },
    })

    await press()

    expect(screen.getByRole('alert').textContent).toBe('Check this field.')
    expect(document.activeElement).toBe(gender)
  })

  test('have no accessibility violations', async () => {
    const { container } = renderForm({ gender: '', shade: '#000000' })

    expect(await findViolations(container)).toEqual([])
  })
})
