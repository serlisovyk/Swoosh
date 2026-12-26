import { describe, expect, jest, test } from '@jest/globals'
import { fireEvent, render, screen } from '@testing-library/react'
import { findViolations } from '@ui/tests/utils/accessibility'
import { RatingInput } from './rating-input'

function getStar(name: string) {
  return screen.getByRole<HTMLInputElement>('radio', { name })
}

function getGroup() {
  return screen.getByRole('radiogroup', { name: 'Your rating' })
}

describe('RatingInput', () => {
  test('names its five stars', () => {
    render(<RatingInput label="Your rating" name="rating" />)

    expect(
      screen
        .getAllByRole('radio')
        .map((star) => star.getAttribute('aria-label')),
    ).toEqual(['1 star', '2 stars', '3 stars', '4 stars', '5 stars'])
  })

  test('puts the chosen number into a form', () => {
    render(
      <form aria-label="Review">
        <RatingInput label="Your rating" name="rating" defaultValue={2} />
      </form>,
    )
    const form = screen.getByRole<HTMLFormElement>('form')

    expect(new FormData(form).get('rating')).toBe('2')

    fireEvent.click(getStar('4 stars'))

    expect(new FormData(form).get('rating')).toBe('4')
  })

  test('gives every star its ref and reports a choice', () => {
    const ref = jest.fn<() => void>()
    const handleChange = jest.fn()

    render(
      <RatingInput
        label="Your rating"
        name="rating"
        ref={ref}
        onChange={handleChange}
      />,
    )

    fireEvent.click(getStar('4 stars'))

    expect(ref).toHaveBeenCalledTimes(5)
    expect(handleChange).toHaveBeenCalledTimes(1)
  })

  test('says it is required without blocking the form', () => {
    render(
      <form aria-label="Review">
        <RatingInput label="Your rating" name="rating" required />
      </form>,
    )

    expect(getGroup().getAttribute('aria-required')).toBe('true')
    expect(getStar('1 star').required).toBe(false)
    expect(screen.getByRole<HTMLFormElement>('form').checkValidity()).toBe(true)
  })

  test('points to its error', () => {
    render(
      <RatingInput label="Your rating" name="rating" error="Choose stars" />,
    )

    expect(getGroup().getAttribute('aria-invalid')).toBe('true')
    expect(getGroup().getAttribute('aria-describedby')).toBe(
      screen.getByRole('alert').id,
    )
  })

  test('disables every star', () => {
    render(<RatingInput label="Your rating" name="rating" disabled />)

    expect(getStar('1 star').matches(':disabled')).toBe(true)
  })

  test.each([undefined, 'Choose stars'])(
    'has no accessibility violations with the error %p',
    async (error) => {
      const { container } = render(
        <RatingInput
          label="Your rating"
          name="rating"
          error={error}
          required
        />,
      )

      const violations = await findViolations(container)

      expect(violations).toEqual([])
    },
  )
})
