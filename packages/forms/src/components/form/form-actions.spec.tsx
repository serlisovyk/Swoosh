import { afterEach, describe, expect, jest, test } from '@jest/globals'
import { act, cleanup, fireEvent, render, screen } from '@testing-library/react'
import { getButton, getInput, mockTurnstile, type } from '../../tests/utils'
import { FIELD_TYPE } from '../../constants'
import type { PageValues } from '../../tests/types'
import type { FormItem, FormProps } from '../../types'

mockTurnstile()

const { Form } = await import('./form')

type Submit = FormProps<PageValues>['onSubmit']

const FIELDS: FormItem<PageValues>[] = [
  { type: FIELD_TYPE.TEXT, name: 'title', label: 'Title', required: true },
  { type: FIELD_TYPE.TEXT, name: 'address', label: 'Address' },
]

const PAGE = { title: 'Trail', address: 'trail' }

function renderForm(props?: Partial<FormProps<PageValues>>) {
  const onSubmit = jest.fn<Submit>()
  const onDirtyChange = jest.fn<(isDirty: boolean) => void>()

  render(
    <Form
      fields={FIELDS}
      defaultValues={PAGE}
      submitLabel="Send"
      submitActions={[{ value: 'publish', label: 'Publish' }]}
      onSubmit={onSubmit}
      onDirtyChange={onDirtyChange}
      {...props}
    />,
  )

  const title = getInput(/^Title/)
  const publish = screen.getByRole<HTMLButtonElement>('button', {
    name: 'Publish',
  })

  return { onSubmit, onDirtyChange, title, publish }
}

async function click(button: HTMLElement) {
  await act(async () => void fireEvent.click(button))
}

describe('A form with several buttons', () => {
  afterEach(cleanup)

  test('names the button that was pressed', async () => {
    const { onSubmit, publish } = renderForm()

    await click(publish)

    expect(onSubmit).toHaveBeenLastCalledWith(PAGE, '', 'publish')

    await click(getButton())

    expect(onSubmit).toHaveBeenLastCalledWith(PAGE, '', undefined)
  })

  test('keeps the named buttons away from the Enter key', () => {
    const { publish } = renderForm()

    expect(publish.type).toBe('button')
    expect(getButton().type).toBe('submit')
  })

  test('checks the fields for a named button too', async () => {
    const { onSubmit, title, publish } = renderForm()
    type(title, '')

    await click(publish)

    expect(onSubmit).not.toHaveBeenCalled()
    expect(document.activeElement).toBe(title)
  })

  test('makes every button wait while another request runs', async () => {
    const { onSubmit, publish } = renderForm({ isBusy: true })

    await click(publish)
    await click(getButton())

    expect(publish.getAttribute('aria-disabled')).toBe('true')
    expect(onSubmit).not.toHaveBeenCalled()
  })

  test('tells whether something was changed', () => {
    const { onDirtyChange, title } = renderForm()

    type(title, 'Road')

    expect(onDirtyChange).toHaveBeenLastCalledWith(true)

    type(title, 'Trail')

    expect(onDirtyChange).toHaveBeenLastCalledWith(false)
  })

  test('takes what was saved as its clean values', async () => {
    const { onSubmit, onDirtyChange, title } = renderForm()
    onSubmit.mockResolvedValue({
      savedValues: { title: 'Road', address: 'road' },
    })

    type(title, 'Road ')

    await click(getButton())

    expect(title.value).toBe('Road')
    expect(getInput('Address').value).toBe('road')
    expect(onDirtyChange).toHaveBeenLastCalledWith(false)
  })

  test('keeps a box that was checked while the request ran', async () => {
    const answer = Promise.withResolvers<Awaited<ReturnType<Submit>>>()

    const { onSubmit } = renderForm({
      fields: [
        ...FIELDS,
        { type: FIELD_TYPE.CHECKBOX, name: 'isHidden', label: 'Hidden' },
      ],
    })

    onSubmit.mockReturnValue(answer.promise)

    await click(getButton())

    const box = screen.getByRole<HTMLInputElement>('checkbox')
    fireEvent.click(box)
    await act(async () => answer.resolve({ savedValues: PAGE }))

    expect(box.checked).toBe(true)
  })

  test('keeps what was typed while the request ran', async () => {
    const { onSubmit, onDirtyChange, title } = renderForm()
    const answer = Promise.withResolvers<Awaited<ReturnType<Submit>>>()
    onSubmit.mockReturnValue(answer.promise)

    await click(getButton())
    type(getInput('Address'), 'paths')

    await act(async () =>
      answer.resolve({ savedValues: { title: 'Road', address: 'trail' } }),
    )

    expect(title.value).toBe('Road')
    expect(getInput('Address').value).toBe('paths')
    expect(onDirtyChange).toHaveBeenLastCalledWith(true)
  })
})
