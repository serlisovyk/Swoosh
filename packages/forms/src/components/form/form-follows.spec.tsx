import {
  afterEach,
  beforeEach,
  describe,
  expect,
  jest,
  test,
} from '@jest/globals'
import { cleanup, fireEvent, render, screen } from '@testing-library/react'
import { installPopoverStubs } from '@ui/tests/utils/popover'
import { getInput, mockTurnstile, press, type } from '../../tests/utils'
import { FIELD_TYPE } from '../../constants'
import type { PageValues } from '../../tests/types'
import type { FormItem, FormProps } from '../../types'

mockTurnstile()

const { Form } = await import('./form')

type Submit = FormProps<PageValues>['onSubmit']

function toAddress(title: string) {
  return title.toLowerCase().replaceAll(' ', '-')
}

const FIELDS: FormItem<PageValues>[] = [
  { type: FIELD_TYPE.TEXT, name: 'title', label: 'Title' },
  {
    type: FIELD_TYPE.TEXT,
    name: 'address',
    label: 'Address',
    follows: { name: 'title', toValue: toAddress },
  },
]

function renderForm(defaultValues?: PageValues) {
  const onSubmit = jest.fn<Submit>()

  render(
    <Form
      fields={FIELDS}
      defaultValues={defaultValues}
      submitLabel="Send"
      onSubmit={onSubmit}
    />,
  )

  const title = getInput('Title')
  const address = getInput('Address')

  return { onSubmit, title, address }
}

describe('A field that follows another one', () => {
  beforeEach(installPopoverStubs)

  afterEach(cleanup)

  test('takes its value from the other one as it is typed', async () => {
    const { onSubmit, title, address } = renderForm()

    type(title, 'Trail Running')

    expect(address.value).toBe('trail-running')

    await press()

    expect(onSubmit.mock.lastCall?.[0]).toEqual({
      title: 'Trail Running',
      address: 'trail-running',
    })
  })

  test('takes its value from a select as it is chosen', () => {
    const fields: FormItem<PageValues>[] = [
      {
        type: FIELD_TYPE.SELECT,
        name: 'title',
        label: 'Title',
        options: [{ value: 'Trail Running', label: 'Trail Running' }],
      },
      ...FIELDS.slice(1),
    ]

    render(
      <Form fields={fields} submitLabel="Send" onSubmit={jest.fn<Submit>()} />,
    )

    fireEvent.click(screen.getByRole('combobox', { name: 'Title' }))
    fireEvent.click(screen.getByRole('option', { name: 'Trail Running' }))

    expect(getInput('Address').value).toBe('trail-running')
  })

  test('stays as the person wrote it', () => {
    const { title, address } = renderForm()
    type(title, 'Trail')
    type(address, 'paths')

    type(title, 'Trail Running')

    expect(address.value).toBe('paths')
  })

  test('stays empty after the person cleared it', () => {
    const { title, address } = renderForm()
    type(title, 'Trail')
    type(address, '')

    type(title, 'Trail Running')

    expect(address.value).toBe('')
  })

  test('keeps its first value until the other one changes', () => {
    const { address } = renderForm({ title: 'Trail', address: 'paths' })

    expect(address.value).toBe('paths')
  })

  test('follows again in a form that is opened anew', () => {
    const first = renderForm()
    type(first.address, 'paths')
    cleanup()

    const { title, address } = renderForm()
    type(title, 'Trail')

    expect(address.value).toBe('trail')
  })
})
