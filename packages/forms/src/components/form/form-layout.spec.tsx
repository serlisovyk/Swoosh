import { afterEach, describe, expect, jest, test } from '@jest/globals'
import { cleanup, fireEvent, render, screen } from '@testing-library/react'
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

mockTurnstile()

const { Form } = await import('./form')

type Submit = FormProps<OrderValues>['onSubmit']

const GROUPED_FIELDS: FormItem<OrderValues>[] = [
  {
    type: FIELD_TYPE.GROUP,
    key: 'contacts',
    'aria-label': 'Contacts',
    fields: [
      { type: FIELD_TYPE.EMAIL, name: 'email', label: 'Email', required: true },
      {
        type: FIELD_TYPE.GROUP,
        key: 'row',
        className: 'row',
        fields: [
          {
            type: FIELD_TYPE.TEXT,
            name: 'address.city',
            label: 'City',
            className: 'wide',
          },
          { type: FIELD_TYPE.TEXTAREA, name: 'comment', label: 'Comment' },
        ],
      },
    ],
  },
]

const ACCOUNT_FIELDS: FormItem<OrderValues>[] = [
  { type: FIELD_TYPE.CHECKBOX, name: 'consent', label: 'Create an account' },
  {
    type: FIELD_TYPE.PASSWORD,
    name: 'password',
    label: 'Password',
    required: true,
    visibleWhen: ({ consent }) => Boolean(consent),
  },
]

const DELIVERY_FIELDS: FormItem<OrderValues>[] = [
  {
    type: FIELD_TYPE.RADIO,
    name: 'method',
    label: 'Delivery',
    options: [
      {
        value: 'pickup',
        label: 'Pickup',
        field: {
          type: FIELD_TYPE.RADIO,
          name: 'comment',
          label: 'Shop',
          options: [{ value: 'harbor', label: 'Harbor' }],
        },
      },
      { value: 'courier', label: 'Courier' },
    ],
  },
  {
    type: FIELD_TYPE.CONTENT,
    key: 'chosen',
    content: ({ method }) => <p>Chosen: {method}</p>,
  },
]

function renderForm(props: Partial<FormProps<OrderValues>>) {
  const onSubmit = jest.fn<Submit>()

  const { container } = render(
    <Form
      fields={GROUPED_FIELDS}
      submitLabel="Send"
      onSubmit={onSubmit}
      {...props}
    />,
  )

  return { onSubmit, container }
}

describe('Form layout', () => {
  afterEach(cleanup)

  test('puts the fields of a group in a block with its class', () => {
    renderForm({ fields: GROUPED_FIELDS })

    const block = screen.getByRole('region', { name: 'Contacts' })
    const row = getInput('City').closest('.row')

    expect(block.contains(getEmail())).toBe(true)
    expect(row?.contains(getInput('Comment'))).toBe(true)
    expect(block.contains(row)).toBe(true)
  })

  test('gives its class to a field', () => {
    renderForm({ fields: GROUPED_FIELDS })

    expect(getInput('City').closest('.wide')).not.toBeNull()
  })

  test('checks the fields of a group and shows their refusal', async () => {
    const { onSubmit } = renderForm({ fields: GROUPED_FIELDS })
    onSubmit.mockResolvedValue({
      message: 'Check the form.',
      fields: { 'address.city': 'TOO_LONG' },
    })

    await press()

    expect(screen.getByText('Enter your email.')).toBeDefined()

    type(getEmail(), 'jane@example.com')
    await press()

    expect(screen.getByText('Check this field.')).toBeDefined()
    expect(screen.queryByText('Check the form.')).toBeNull()
  })

  test('shows a hidden field only when the values ask for it', () => {
    renderForm({ fields: ACCOUNT_FIELDS })

    expect(screen.queryByLabelText(/^Password/)).toBeNull()

    fireEvent.click(screen.getByRole('checkbox'))

    expect(getPassword()).toBeDefined()
  })

  test('does not check a hidden field', async () => {
    const { onSubmit } = renderForm({ fields: ACCOUNT_FIELDS })
    fireEvent.click(screen.getByRole('checkbox'))
    fireEvent.click(screen.getByRole('checkbox'))

    await press()

    expect(onSubmit).toHaveBeenCalledTimes(1)
  })

  test('keeps what was typed in a field while it is hidden', async () => {
    const { onSubmit } = renderForm({ fields: ACCOUNT_FIELDS })
    fireEvent.click(screen.getByRole('checkbox'))
    type(getPassword(), 'qwerty1235')

    fireEvent.click(screen.getByRole('checkbox'))
    fireEvent.click(screen.getByRole('checkbox'))

    expect(getPassword().value).toBe('qwerty1235')

    await press()

    expect(onSubmit.mock.lastCall?.[0]).toMatchObject({
      consent: true,
      password: 'qwerty1235',
    })
  })

  test('announces a refusal that names only a hidden field', async () => {
    const { onSubmit } = renderForm({ fields: ACCOUNT_FIELDS })
    onSubmit.mockResolvedValue({
      message: 'Check the form.',
      fields: { password: 'TOO_SHORT' },
    })

    await press()

    expect(screen.getByRole('alert').textContent).toBe('Check the form.')
  })

  test('puts the captcha, the failure and the button where asked', async () => {
    const { onSubmit } = renderForm({
      fields: [
        {
          type: FIELD_TYPE.GROUP,
          key: 'block',
          'aria-label': 'Order summary',
          fields: [{ type: FIELD_TYPE.SUBMIT, key: 'submit' }],
        },
        {
          type: FIELD_TYPE.CONTENT,
          key: 'after',
          content: <p>Under the button</p>,
        },
      ],
      captchaSiteKey: 'test-site-key',
    })
    onSubmit.mockResolvedValue({ message: 'Try again later.' })

    await press()

    const block = screen.getByRole('region', { name: 'Order summary' })

    expect(block.contains(getButton())).toBe(true)
    expect(block.contains(screen.getByRole('alert'))).toBe(true)
    expect(screen.getByText('Under the button').previousElementSibling).toBe(
      block,
    )
    expect(screen.getAllByRole('button')).toHaveLength(1)
  })

  test('gives the button its look and its class', () => {
    renderForm({ submitVariant: 'outline', submitClassName: 'apply' })

    expect([...getButton().classList]).toEqual(['button', 'outline', 'apply'])
  })

  test('connects a field and a text area with the texts they name', () => {
    renderForm({
      fields: [
        {
          type: FIELD_TYPE.TEXT,
          name: 'comment',
          label: 'Title',
          'aria-describedby': 'title-lines',
        },
        {
          type: FIELD_TYPE.TEXTAREA,
          name: 'email',
          label: 'Description',
          'aria-describedby': 'description-lines',
        },
      ],
    })

    const title = getInput('Title')
    const description = getInput('Description')

    expect(title.getAttribute('aria-describedby')).toBe('title-lines')
    expect(description.getAttribute('aria-describedby')).toBe(
      'description-lines',
    )
  })

  test('draws the line look and a radio without its caption', () => {
    renderForm({
      fields: [
        {
          type: FIELD_TYPE.TEXT,
          name: 'comment',
          label: 'Code',
          variant: 'line',
        },
        {
          type: FIELD_TYPE.TEXTAREA,
          name: 'email',
          label: 'Ask',
          variant: 'line',
        },
        {
          type: FIELD_TYPE.RADIO,
          name: 'method',
          label: 'Shop',
          isLabelHidden: true,
          options: [{ value: 'one', label: 'One' }],
        },
      ],
    })

    expect([...getInput('Code').classList]).toEqual(['line'])
    expect([...getInput('Ask').classList]).toEqual(['line'])
    expect(screen.getByText('Shop').className).toBe('hiddenCaption')
  })

  test('does not measure a password that is not a new one', async () => {
    const { onSubmit } = renderForm({
      fields: [
        {
          type: FIELD_TYPE.PASSWORD,
          name: 'password',
          label: 'Old password',
          isAnyLength: true,
        },
      ],
    })
    type(getInput('Old password'), '123')

    await press()

    expect(onSubmit).toHaveBeenCalledTimes(1)
  })

  test('draws content that follows the values', () => {
    renderForm({
      fields: DELIVERY_FIELDS,
      defaultValues: { method: 'pickup' },
    })

    expect(screen.getByText('Chosen: pickup')).toBeDefined()

    fireEvent.click(getInput('Courier'))

    expect(screen.getByText('Chosen: courier')).toBeDefined()
  })

  test('gives the value of a field under an option of a radio', async () => {
    const { onSubmit } = renderForm({ fields: DELIVERY_FIELDS })
    fireEvent.click(getInput('Pickup'))
    fireEvent.click(getInput('Harbor'))

    await press()

    expect(onSubmit.mock.lastCall?.[0]).toMatchObject({
      method: 'pickup',
      comment: 'harbor',
    })
  })

  test('shows the refusal of a field under an option at that field', async () => {
    const { onSubmit } = renderForm({ fields: DELIVERY_FIELDS })
    onSubmit.mockResolvedValue({
      message: 'Check the form.',
      fields: { comment: 'INVALID' },
    })

    await press()

    const shops = screen.getByRole('radiogroup', { name: 'Shop' })

    expect(shops.textContent).toContain('Check this field.')
    expect(screen.queryByText('Check the form.')).toBeNull()
  })

  test('has no violations with a field under an option', async () => {
    const { container } = renderForm({ fields: DELIVERY_FIELDS })

    expect(await findViolations(container)).toEqual([])
  })

  test('has no accessibility violations with groups', async () => {
    const { container } = renderForm({})

    await press()

    expect(await findViolations(container)).toEqual([])
  })
})
