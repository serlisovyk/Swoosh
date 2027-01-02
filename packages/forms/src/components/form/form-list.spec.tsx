import { afterEach, describe, expect, jest, test } from '@jest/globals'
import { act, cleanup, fireEvent, render, screen } from '@testing-library/react'
import { findViolations } from '@ui/tests/utils/accessibility'
import { getInput, mockTurnstile, press, type } from '../../tests/utils'
import { FIELD_TYPE } from '../../constants'
import { PALETTE_FIELDS } from '../../tests/constants'
import type { PaletteValues } from '../../tests/types'
import type { FormItem, FormProps } from '../../types'

mockTurnstile()

const { Form } = await import('./form')

type Submit = FormProps<PaletteValues>['onSubmit']

const TWO_COLORS = {
  title: 'Autumn',
  colors: [
    { name: 'Sand', hex: '#d8c7a3' },
    { name: 'Rust', hex: '#a0522d' },
  ],
}

const HIDEABLE_FIELDS: FormItem<PaletteValues>[] = [
  { type: FIELD_TYPE.TEXT, name: 'title', label: 'Title' },
  {
    type: FIELD_TYPE.LIST,
    name: 'colors',
    addLabel: 'Add color',
    createItem: () => ({ name: '', hex: '' }),
    createFields: ({ index }) => [
      {
        type: FIELD_TYPE.TEXT,
        name: `colors.${index}.name`,
        label: 'Color',
        required: true,
        visibleWhen: ({ title }) => title !== '',
      },
    ],
    getRemoveLabel: ({ index }) => `Remove color ${index + 1}`,
  },
]

function renderForm(defaultValues: PaletteValues = TWO_COLORS) {
  const onSubmit = jest.fn<Submit>()

  const { container } = render(
    <Form
      fields={PALETTE_FIELDS}
      defaultValues={defaultValues}
      submitLabel="Send"
      onSubmit={onSubmit}
    />,
  )

  return { onSubmit, container }
}

function getNames() {
  return screen
    .getAllByRole<HTMLInputElement>('textbox', { name: /^Color \d/ })
    .map(({ value }) => value)
}

function pressAdd() {
  fireEvent.click(screen.getByRole('button', { name: 'Add color' }))
}

function pressRemove(name: string) {
  fireEvent.click(screen.getByRole('button', { name: `Remove ${name}` }))
}

describe('A list of a form', () => {
  afterEach(cleanup)

  test('sends the items as they were typed', async () => {
    const { onSubmit } = renderForm()

    type(getInput('Color 2'), 'Brick')

    await press()

    expect(onSubmit.mock.lastCall?.[0]).toEqual({
      title: 'Autumn',
      colors: [TWO_COLORS.colors[0], { name: 'Brick', hex: '#a0522d' }],
    })
  })

  test('adds an item made from the others and goes to it', async () => {
    const { onSubmit } = renderForm()

    pressAdd()

    expect(getNames()).toEqual(['Sand', 'Rust', ''])
    expect(document.activeElement).toBe(getInput('Color 3'))

    type(getInput('Color 3'), 'Moss')
    await press()

    expect(onSubmit.mock.lastCall?.[0].colors[2]).toEqual({
      name: 'Moss',
      hex: '#a0522d',
    })
  })

  test.each([
    ['Sand', 'Color 1', ['Rust', 'Moss']],
    ['Rust', 'Color 2', ['Sand', 'Moss']],
    ['Moss', 'Color 2', ['Sand', 'Rust']],
  ])('removes %s and goes to a neighbor', (name, focused, left) => {
    renderForm({
      title: 'Autumn',
      colors: [...TWO_COLORS.colors, { name: 'Moss', hex: '#8a9a5b' }],
    })

    pressRemove(name)

    expect(getNames()).toEqual(left)
    expect(document.activeElement).toBe(getInput(focused))
  })

  test('says why an item can not be removed', () => {
    renderForm({
      title: 'Autumn',
      colors: [{ name: 'Sand', hex: '#d8c7a3' }],
    })

    const remove = screen.getByRole<HTMLButtonElement>('button', {
      name: 'Remove Sand',
      description: 'The last color stays.',
    })

    expect(remove.disabled).toBe(true)
  })

  test('stops adding at the limit', () => {
    renderForm()
    pressAdd()

    const add = screen.getByRole<HTMLButtonElement>('button', {
      name: 'Add color',
    })

    expect(add.disabled).toBe(true)
  })

  test('shows a wrong field of an item and focuses it', async () => {
    const { onSubmit } = renderForm()
    type(getInput('Color 2'), 'sand')

    await press()

    expect(screen.getByRole('alert').textContent).toBe('This name is taken.')
    expect(document.activeElement).toBe(getInput('Color 2'))
    expect(onSubmit).not.toHaveBeenCalled()
  })

  test('shows a refusal of the API at the field of an item', async () => {
    const { onSubmit } = renderForm()

    onSubmit.mockResolvedValue({
      message: 'Refused',
      fields: { 'colors.1.hex': 'INVALID' },
    })

    await press()

    const shade = getInput('Shade of color 2')

    expect(shade.getAttribute('aria-invalid')).toBe('true')
    expect(document.activeElement).toBe(shade)
    expect(screen.getAllByRole('alert')).toHaveLength(1)
  })

  test('hides a field of an item as long as it is not needed', () => {
    render(
      <Form
        fields={HIDEABLE_FIELDS}
        defaultValues={TWO_COLORS}
        submitLabel="Send"
        onSubmit={jest.fn<Submit>()}
      />,
    )

    expect(screen.getAllByRole('textbox', { name: 'Color' })).toHaveLength(2)

    type(getInput('Title'), '')

    expect(screen.queryByRole('textbox', { name: 'Color' })).toBeNull()
  })

  test('is sent with a required field of an item that is hidden', async () => {
    const onSubmit = jest.fn<Submit>()

    render(
      <Form
        fields={HIDEABLE_FIELDS}
        defaultValues={{ title: 'Autumn', colors: [{ name: '', hex: '' }] }}
        submitLabel="Send"
        onSubmit={onSubmit}
      />,
    )

    type(getInput('Title'), '')

    await press()

    expect(onSubmit).toHaveBeenCalledTimes(1)
  })

  test('switches everything off', () => {
    render(
      <Form
        fields={PALETTE_FIELDS}
        defaultValues={TWO_COLORS}
        disabled
        submitLabel="Send"
        onSubmit={jest.fn<Submit>()}
      />,
    )

    const controls = [
      ...screen.getAllByRole<HTMLInputElement>('textbox'),
      ...screen.getAllByRole<HTMLButtonElement>('button'),
    ]

    expect(controls.every(({ disabled }) => disabled)).toBe(true)
  })

  test('keeps what was typed in an item while the request ran', async () => {
    const { onSubmit } = renderForm()
    const answer = Promise.withResolvers<Awaited<ReturnType<Submit>>>()
    onSubmit.mockReturnValue(answer.promise)

    await press()
    type(getInput('Color 2'), 'Brick')
    await act(async () => answer.resolve({ savedValues: TWO_COLORS }))

    expect(getNames()).toEqual(['Sand', 'Brick'])
  })

  test('adds and removes nothing while the request runs', async () => {
    const { onSubmit } = renderForm()
    const answer = Promise.withResolvers<Awaited<ReturnType<Submit>>>()
    onSubmit.mockReturnValue(answer.promise)

    await press()
    pressAdd()
    pressRemove('Sand')

    expect(getNames()).toEqual(['Sand', 'Rust'])

    await act(async () => answer.resolve({ savedValues: TWO_COLORS }))
    pressAdd()

    expect(getNames()).toHaveLength(3)
  })

  test('stays in the field of an item after a save', async () => {
    const { onSubmit } = renderForm()
    onSubmit.mockResolvedValue({ savedValues: TWO_COLORS })

    getInput('Color 2').focus()

    await press()

    expect(document.activeElement).toBe(getInput('Color 2'))
  })

  test('has no accessibility violations', async () => {
    const { container } = renderForm()

    expect(await findViolations(container)).toEqual([])
  })
})
