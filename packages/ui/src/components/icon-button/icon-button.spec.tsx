import { describe, expect, jest, test } from '@jest/globals'
import { fireEvent, render, screen } from '@testing-library/react'
import { findViolations } from '@ui/tests/utils/accessibility'
import { IconButton } from './icon-button'

describe('IconButton', () => {
  test('is named by its label and calls onClick', () => {
    const handleClick = jest.fn()

    render(
      <IconButton icon="search" aria-label="Search" onClick={handleClick} />,
    )

    fireEvent.click(screen.getByRole('button', { name: 'Search' }))

    expect(handleClick).toHaveBeenCalledTimes(1)
  })

  test('does not call onClick when it is disabled', () => {
    const handleClick = jest.fn()

    render(
      <IconButton
        icon="search"
        aria-label="Search"
        disabled
        onClick={handleClick}
      />,
    )

    fireEvent.click(screen.getByRole('button', { name: 'Search' }))

    expect(handleClick).not.toHaveBeenCalled()
  })

  test('does not submit a form and keeps the class it is given', () => {
    render(<IconButton icon="search" aria-label="Search" className="wide" />)

    const button = screen.getByRole('button', { name: 'Search' })

    expect(button.getAttribute('type')).toBe('button')
    expect([...button.classList]).toEqual(['iconButton', 'wide'])
  })

  test.each([undefined, 0])('shows no counter for %s', (count) => {
    render(<IconButton icon="heart" aria-label="Favorites" count={count} />)

    const button = screen.getByRole('button', { name: 'Favorites' })

    expect(button.textContent).toBe('')
  })

  test.each([
    [1, '1'],
    [99, '99'],
    [100, '99+'],
  ])('shows %s as %s, hidden from screen readers', (count, text) => {
    render(
      <IconButton
        icon="heart"
        aria-label={`Favorites, ${count} items`}
        count={count}
      />,
    )

    const counter = screen.getByText(text)

    expect(counter.getAttribute('aria-hidden')).toBe('true')
    expect(
      screen.getByRole('button', { name: `Favorites, ${count} items` }),
    ).toBeDefined()
  })

  test('has no accessibility violations', async () => {
    const { container } = render(
      <>
        <IconButton icon="search" aria-label="Search" />
        <IconButton icon="handbag" aria-label="Cart, 7 items" count={7} />
      </>,
    )

    const violations = await findViolations(container)

    expect(violations).toEqual([])
  })
})
