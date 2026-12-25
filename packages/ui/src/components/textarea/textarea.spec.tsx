import { createRef } from 'react'
import { describe, expect, test } from '@jest/globals'
import { render, screen } from '@testing-library/react'
import { findViolations } from '@ui/tests/utils/accessibility'
import { Textarea } from './textarea'

describe('Textarea', () => {
  test('is named by its label and described by its error', () => {
    render(<Textarea label="Question" error="Enter your question" />)

    const textarea = screen.getByRole('textbox', {
      name: 'Question',
      description: 'Enter your question',
    })

    expect(textarea.tagName).toBe('TEXTAREA')
    expect(textarea.getAttribute('aria-invalid')).toBe('true')
  })

  test('is required and marked when it is asked to', () => {
    render(<Textarea label="Question" required />)

    const textarea = screen.getByRole<HTMLTextAreaElement>('textbox', {
      name: 'Question',
    })

    expect(textarea.required).toBe(true)
    expect(screen.getByText('*')).toBeDefined()
  })

  test('passes its props and the ref to the textarea', () => {
    const ref = createRef<HTMLTextAreaElement>()

    render(
      <form aria-label="Contact">
        <Textarea
          ref={ref}
          label="Question"
          name="question"
          defaultValue="Is it in stock?"
        />
      </form>,
    )

    const data = new FormData(screen.getByRole<HTMLFormElement>('form'))

    expect(data.get('question')).toBe('Is it in stock?')
    expect(ref.current).toBe(screen.getByRole('textbox'))
  })

  test('gives its class to the root of the field', () => {
    const { container } = render(<Textarea label="Question" className="wide" />)

    expect([...(container.firstElementChild?.classList ?? [])]).toContain(
      'wide',
    )
    expect([...screen.getByRole('textbox').classList]).toEqual(['box'])
  })

  test.each([
    ['box' as const, null],
    ['line' as const, ' '],
  ])('has its placeholder in the %s look', (variant, expected) => {
    render(<Textarea label="Question" variant={variant} />)

    const textarea = screen.getByRole('textbox')

    expect(textarea.getAttribute('placeholder')).toBe(expected)
    expect([...textarea.classList]).toEqual([variant])
  })

  test('has no accessibility violations', async () => {
    const { container } = render(
      <>
        <Textarea label="Comment" />
        <Textarea label="Question" variant="line" required error="Required" />
        <Textarea label="Note" disabled />
      </>,
    )

    const violations = await findViolations(container)

    expect(violations).toEqual([])
  })
})
