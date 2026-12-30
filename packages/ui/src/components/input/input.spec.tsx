import { createRef } from 'react'
import { describe, expect, test } from '@jest/globals'
import { render, screen } from '@testing-library/react'
import { findViolations } from '@ui/tests/utils/accessibility'
import { Input } from './input'

describe('Input', () => {
  test('is named by its label', () => {
    render(<Input label="Email" type="email" />)

    expect(screen.getByRole('textbox', { name: 'Email' })).toBeDefined()
  })

  test('is required and marked when it is asked to', () => {
    render(<Input label="Email" required />)

    const input = screen.getByRole<HTMLInputElement>('textbox', {
      name: 'Email',
    })

    expect(input.required).toBe(true)
    expect(screen.getByText('*')).toBeDefined()
  })

  test('is described by its error and keeps the description it is given', () => {
    render(
      <>
        <Input
          label="Email"
          id="email"
          aria-describedby="hint"
          error="Enter a correct email"
        />
        <p id="hint">We never share it</p>
      </>,
    )

    const input = screen.getByRole('textbox', {
      name: 'Email',
      description: 'We never share it Enter a correct email',
    })

    expect(input.getAttribute('aria-invalid')).toBe('true')
  })

  test('is described by its hint, before its error', () => {
    render(
      <Input label="Sizes" hint="For example: 40, 41" error="Enter a size" />,
    )

    const input = screen.getByRole('textbox', {
      name: 'Sizes',
      description: 'For example: 40, 41 Enter a size',
    })

    expect(input.getAttribute('aria-invalid')).toBe('true')
  })

  test('is not marked as wrong without an error', () => {
    render(<Input label="Email" />)

    const input = screen.getByRole('textbox')

    expect(input.hasAttribute('aria-invalid')).toBe(false)
    expect(input.hasAttribute('aria-describedby')).toBe(false)
  })

  test('gives each field its own id', () => {
    render(
      <>
        <Input label="Name" />
        <Input label="Email" />
      </>,
    )

    const name = screen.getByRole('textbox', { name: 'Name' })
    const email = screen.getByRole('textbox', { name: 'Email' })

    expect(name.id).not.toBe(email.id)
  })

  test('passes its props and the ref to the input', () => {
    const ref = createRef<HTMLInputElement>()

    render(
      <form aria-label="Sign up">
        <Input
          ref={ref}
          label="Email"
          name="email"
          defaultValue="jane@example.com"
        />
      </form>,
    )

    const data = new FormData(screen.getByRole<HTMLFormElement>('form'))

    expect(data.get('email')).toBe('jane@example.com')
    expect(ref.current).toBe(screen.getByRole('textbox'))
  })

  test('gives its class to the root of the field', () => {
    const { container } = render(<Input label="Email" className="wide" />)

    const input = screen.getByRole('textbox')

    expect([...(container.firstElementChild?.classList ?? [])]).toContain(
      'wide',
    )
    expect([...input.classList]).toEqual(['box'])
  })

  test.each([
    [undefined, ' '],
    ['', ' '],
    ['jane@example.com', 'jane@example.com'],
  ])(
    'has a placeholder in the line look, given %p',
    (placeholder, expected) => {
      render(<Input label="Email" variant="line" placeholder={placeholder} />)

      const input = screen.getByRole('textbox')

      expect(input.getAttribute('placeholder')).toBe(expected)
      expect([...input.classList]).toEqual(['line'])
    },
  )

  test('has no placeholder of its own in the box look', () => {
    render(<Input label="Email" />)

    expect(screen.getByRole('textbox').hasAttribute('placeholder')).toBe(false)
  })

  test('puts the action beside the input', () => {
    render(<Input label="Promo code" action={<button>Apply</button>} />)

    const input = screen.getByRole('textbox')

    expect(screen.getByRole('button', { name: 'Apply' })).toBeDefined()
    expect([...input.classList]).toEqual(['box', 'withAction'])
    expect(screen.getByText('Promo code').parentElement?.classList).toContain(
      'fieldWithAction',
    )
  })

  test('keeps its name in the dark look, the label only for a reader', () => {
    render(<Input label="Email" variant="dark" />)

    const input = screen.getByRole('textbox', { name: 'Email' })

    expect([...input.classList]).toEqual(['dark'])
    expect([...screen.getByText('Email').classList]).toContain('hiddenLabel')
    expect(input.hasAttribute('placeholder')).toBe(false)
  })

  test('has no accessibility violations', async () => {
    const { container } = render(
      <>
        <Input label="Name" required />
        <Input label="Email" error="Enter a correct email" />
        <Input label="Promo code" variant="line" />
        <Input label="City" disabled />
        <Input label="News" variant="dark" error="Enter a correct email" />
      </>,
    )

    const violations = await findViolations(container)

    expect(violations).toEqual([])
  })
})
