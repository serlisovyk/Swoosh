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

  test('has no accessibility violations', async () => {
    const { container } = render(
      <>
        <Button icon="shopping-bag">Add to cart</Button>
        <Button disabled>Learn more</Button>
      </>,
    )

    const violations = await findViolations(container)

    expect(violations).toEqual([])
  })
})
