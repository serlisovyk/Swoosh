import { describe, expect, jest, test } from '@jest/globals'
import { fireEvent, render, screen } from '@testing-library/react'
import { mockPathname } from '@/tests/utils'

mockPathname()

const { SearchForm } = await import('./search-form')

function getField() {
  return screen.getByRole<HTMLInputElement>('searchbox', {
    name: 'Search the catalog',
  })
}

describe('SearchForm', () => {
  test('sends its text to the catalog', () => {
    render(<SearchForm variant="box" />)

    const form = getField().form

    expect(form?.getAttribute('action')).toBe('/catalog')
    expect(getField().name).toBe('search')
    expect(getField().maxLength).toBe(100)
    expect(
      screen.getByRole('button', { name: 'Search' }).getAttribute('type'),
    ).toBe('submit')
  })

  test('holds the text of the address and follows it', () => {
    window.history.replaceState(null, '', '?search=nike')

    const { rerender } = render(<SearchForm variant="box" />)

    fireEvent.change(getField(), { target: { value: 'typed' } })
    window.history.replaceState(null, '', '?search=puma')
    rerender(<SearchForm variant="box" />)

    expect(getField().value).toBe('puma')
  })

  test('says that it was sent', () => {
    const handleSubmit = jest.fn()

    render(<SearchForm variant="drawer" onSubmit={handleSubmit} />)

    fireEvent.submit(getField())

    expect(handleSubmit).toHaveBeenCalledTimes(1)
  })
})
