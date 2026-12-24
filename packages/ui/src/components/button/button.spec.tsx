import type { SubmitEvent } from 'react'
import { describe, expect, jest, test } from '@jest/globals'
import { fireEvent, render, screen } from '@testing-library/react'
import { findViolations } from '@ui/tests/utils/accessibility'
import { Button } from './button'

describe('Button', () => {
  test('calls onClick', () => {
    const handleClick = jest.fn()

    render(<Button onClick={handleClick}>Learn more</Button>)

    fireEvent.click(screen.getByRole('button', { name: 'Learn more' }))

    expect(handleClick).toHaveBeenCalledTimes(1)
  })

  test('does not call onClick when it is disabled', () => {
    const handleClick = jest.fn()

    render(
      <Button disabled onClick={handleClick}>
        Learn more
      </Button>,
    )

    fireEvent.click(screen.getByRole('button', { name: 'Learn more' }))

    expect(handleClick).not.toHaveBeenCalled()
  })

  test('submits a form only when it is asked to', () => {
    render(
      <>
        <Button>Cancel</Button>
        <Button type="submit">Send</Button>
      </>,
    )

    const cancel = screen.getByRole('button', { name: 'Cancel' })
    const submit = screen.getByRole('button', { name: 'Send' })

    expect(cancel.getAttribute('type')).toBe('button')
    expect(submit.getAttribute('type')).toBe('submit')
  })

  test('is black by default and keeps the class it is given', () => {
    render(<Button className="wide">Learn more</Button>)

    const button = screen.getByRole('button', { name: 'Learn more' })

    expect([...button.classList]).toEqual(['button', 'black', 'wide'])
  })

  test.each(['black', 'orange', 'outline'] as const)(
    'takes the class of the %s variant',
    (variant) => {
      render(<Button variant={variant}>Learn more</Button>)

      const button = screen.getByRole('button', { name: 'Learn more' })

      expect([...button.classList]).toEqual(['button', variant])
    },
  )

  test('shows an icon only when it is given one', () => {
    const { container, rerender } = render(<Button>Learn more</Button>)

    expect(container.querySelector('svg')).toBeNull()

    rerender(<Button icon="arrow-right">Learn more</Button>)

    expect(container.querySelector('svg')).not.toBeNull()
    expect(screen.getByRole('button', { name: 'Learn more' })).toBeDefined()
  })

  test('does not call onClick while it is loading', () => {
    const handleClick = jest.fn()

    render(
      <Button isLoading onClick={handleClick}>
        Learn more
      </Button>,
    )

    fireEvent.click(screen.getByRole('button', { name: 'Learn more' }))

    expect(handleClick).not.toHaveBeenCalled()
  })

  test('does not submit a form while it is loading', () => {
    const handleSubmit = jest.fn((event: SubmitEvent) => event.preventDefault())

    const { rerender } = render(
      <form onSubmit={handleSubmit}>
        <Button type="submit" isLoading>
          Send
        </Button>
      </form>,
    )

    fireEvent.click(screen.getByRole('button', { name: 'Send' }))

    expect(handleSubmit).not.toHaveBeenCalled()

    rerender(
      <form onSubmit={handleSubmit}>
        <Button type="submit">Send</Button>
      </form>,
    )

    fireEvent.click(screen.getByRole('button', { name: 'Send' }))

    expect(handleSubmit).toHaveBeenCalledTimes(1)
  })

  test('keeps its name and the focus while it is loading', () => {
    const { rerender } = render(<Button>Learn more</Button>)

    const button = screen.getByRole('button', { name: 'Learn more' })

    button.focus()

    rerender(<Button isLoading>Learn more</Button>)

    expect(screen.getByRole('button', { name: 'Learn more' })).toBe(button)
    expect(document.activeElement).toBe(button)
    expect(button.getAttribute('aria-disabled')).toBe('true')
    expect(button.getAttribute('aria-busy')).toBe('true')
    expect(button.hasAttribute('disabled')).toBe(false)
  })

  test('shows the spinner in place of the icon', () => {
    const { container } = render(
      <Button icon="arrow-right" isLoading>
        Learn more
      </Button>,
    )

    const label = screen.getByText('Learn more')

    expect(container.querySelectorAll('svg')).toHaveLength(1)
    expect(container.querySelector('.icon output')).not.toBeNull()
    expect([...label.classList]).toEqual(['label'])
  })

  test('shows the spinner in place of the text without an icon', () => {
    const { container } = render(<Button isLoading>Learn more</Button>)

    const label = screen.getByText('Learn more')

    expect(container.querySelector('.overlay output')).not.toBeNull()
    expect([...label.classList]).toEqual(['label', 'replaced'])
  })

  test('has no accessibility violations', async () => {
    const { container } = render(
      <>
        <Button icon="handbag">Add to cart</Button>
        <Button disabled>Learn more</Button>
        <Button icon="arrow-right" isLoading>
          Send
        </Button>
        <Button isLoading>Leave a review</Button>
      </>,
    )

    const violations = await findViolations(container)

    expect(violations).toEqual([])
  })
})
