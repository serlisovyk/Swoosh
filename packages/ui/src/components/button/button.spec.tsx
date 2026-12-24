import { describe, expect, jest, test } from '@jest/globals'
import { fireEvent, render, screen } from '@testing-library/react'
import { findViolations } from '@ui/tests/utils/accessibility'
import { Button } from './button'

describe('Button', () => {
  test('calls onClick', () => {
    const handleClick = jest.fn()

    render(<Button onClick={handleClick}>Подробнее</Button>)
    fireEvent.click(screen.getByRole('button', { name: 'Подробнее' }))

    expect(handleClick).toHaveBeenCalledTimes(1)
  })

  test('does not call onClick when it is disabled', () => {
    const handleClick = jest.fn()

    render(
      <Button disabled onClick={handleClick}>
        Подробнее
      </Button>,
    )
    fireEvent.click(screen.getByRole('button', { name: 'Подробнее' }))

    expect(handleClick).not.toHaveBeenCalled()
  })

  test('submits a form only when it is asked to', () => {
    render(
      <>
        <Button>Отмена</Button>
        <Button type="submit">Отправить</Button>
      </>,
    )

    const cancel = screen.getByRole('button', { name: 'Отмена' })
    const submit = screen.getByRole('button', { name: 'Отправить' })

    expect(cancel.getAttribute('type')).toBe('button')
    expect(submit.getAttribute('type')).toBe('submit')
  })

  test('is black by default and keeps the class it is given', () => {
    render(<Button className="wide">Подробнее</Button>)

    const button = screen.getByRole('button', { name: 'Подробнее' })

    expect([...button.classList]).toEqual(['button', 'black', 'wide'])
  })

  test.each(['black', 'orange', 'outline'] as const)(
    'takes the class of the %s variant',
    (variant) => {
      render(<Button variant={variant}>Подробнее</Button>)

      const button = screen.getByRole('button', { name: 'Подробнее' })

      expect([...button.classList]).toEqual(['button', variant])
    },
  )

  test('shows an icon only when it is given one', () => {
    const { container, rerender } = render(<Button>Подробнее</Button>)

    expect(container.querySelector('svg')).toBeNull()

    rerender(<Button icon="arrow-right">Подробнее</Button>)

    expect(container.querySelector('svg')).not.toBeNull()
    expect(screen.getByRole('button', { name: 'Подробнее' })).toBeDefined()
  })

  test('has no accessibility violations', async () => {
    const { container } = render(
      <>
        <Button icon="shopping-bag">Добавить в корзину</Button>
        <Button disabled>Подробнее</Button>
      </>,
    )

    const violations = await findViolations(container)

    expect(violations).toEqual([])
  })
})
