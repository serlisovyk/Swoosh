import { describe, expect, test } from '@jest/globals'
import { fireEvent, render, screen } from '@testing-library/react'
import { findViolations } from '@ui/tests/utils/accessibility'
import { Checkbox } from './checkbox'

const CONSENT = (
  <>
    I accept the <a href="#privacy">privacy policy</a>
  </>
)

function getBox(name = 'I accept the privacy policy') {
  return screen.getByRole<HTMLInputElement>('checkbox', { name })
}

describe('Checkbox', () => {
  test('is ticked by a click on its text', () => {
    render(<Checkbox label="Create an account" />)

    fireEvent.click(screen.getByText('Create an account'))

    expect(getBox('Create an account').checked).toBe(true)
  })

  test('is not ticked by a click on a link in its label', () => {
    render(<Checkbox label={CONSENT} />)

    fireEvent.click(screen.getByRole('link', { name: 'privacy policy' }))

    expect(getBox().checked).toBe(false)
  })

  test('puts its value into a form', () => {
    render(
      <form aria-label="Order">
        <Checkbox name="account" value="yes" label="Create an account" />
      </form>,
    )
    const form = screen.getByRole<HTMLFormElement>('form')

    expect(new FormData(form).get('account')).toBeNull()

    fireEvent.click(getBox('Create an account'))

    expect(new FormData(form).get('account')).toBe('yes')
  })

  test('stays a native required field with a mark out of its name', () => {
    render(<Checkbox required label={CONSENT} />)

    expect(getBox().required).toBe(true)
    expect(screen.getByText('*').getAttribute('aria-hidden')).toBe('true')
  })

  test('points to its error and keeps the description of the caller', () => {
    render(
      <Checkbox
        id="consent"
        aria-describedby="hint"
        label={CONSENT}
        error="Accept the policy"
      />,
    )

    expect(getBox().getAttribute('aria-invalid')).toBe('true')
    expect(getBox().getAttribute('aria-describedby')).toBe('hint consent-error')
    expect(screen.getByRole('alert').textContent).toBe('Accept the policy')
  })

  test('has no error attributes without an error', () => {
    render(<Checkbox label={CONSENT} />)

    expect(getBox().hasAttribute('aria-invalid')).toBe(false)
    expect(screen.queryByRole('alert')).toBeNull()
  })

  test.each([
    [undefined, 'medium'],
    ['small' as const, 'small'],
  ])('takes the class of the %s size', (size, className) => {
    const { container } = render(
      <Checkbox size={size} className="wide" label={CONSENT} />,
    )

    expect([...(container.firstElementChild?.classList ?? [])]).toEqual([
      'checkbox',
      className,
      'wide',
    ])
  })

  test.each([undefined, 'Accept the policy'])(
    'has no accessibility violations with the error %p',
    async (error) => {
      const { container } = render(
        <Checkbox required label={CONSENT} error={error} />,
      )

      const violations = await findViolations(container)

      expect(violations).toEqual([])
    },
  )
})
