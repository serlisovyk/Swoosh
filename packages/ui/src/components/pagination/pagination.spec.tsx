import type { ComponentPropsWithRef } from 'react'
import { describe, expect, jest, test } from '@jest/globals'
import { fireEvent, render, screen } from '@testing-library/react'
import { findViolations } from '@ui/tests/utils/accessibility'
import { Pagination } from '.'

function getHref(page: number) {
  return `/catalog?page=${page}`
}

function RouterLink({ children, ...linkProps }: ComponentPropsWithRef<'a'>) {
  return (
    <a {...linkProps} data-router>
      {children}
    </a>
  )
}

function getLink(name: string) {
  return screen.getByRole('link', { name })
}

describe('Pagination', () => {
  test('links to its pages and to the two beside the current one', () => {
    render(<Pagination currentPage={10} totalPages={50} getHref={getHref} />)

    expect(getLink('Back').getAttribute('href')).toBe('/catalog?page=9')
    expect(getLink('Page 50').getAttribute('href')).toBe('/catalog?page=50')
    expect(getLink('Next').getAttribute('href')).toBe('/catalog?page=11')
    expect(screen.getByRole('navigation', { name: 'Pagination' })).toBeDefined()
  })

  test('marks the current page', () => {
    render(<Pagination currentPage={2} totalPages={3} getHref={getHref} />)

    const marked = screen
      .getAllByRole('link')
      .filter((link) => link.getAttribute('aria-current') === 'page')

    expect(marked.map((link) => link.textContent)).toEqual(['2'])
  })

  test.each([
    [1, 'Back', 'Next'],
    [3, 'Next', 'Back'],
  ])('on page %i of 3 does not link %s', (currentPage, missing, present) => {
    render(
      <Pagination currentPage={currentPage} totalPages={3} getHref={getHref} />,
    )

    expect(screen.queryByRole('link', { name: missing })).toBeNull()
    expect(getLink(present)).toBeDefined()
  })

  test('leads back to the last page from a page beyond it', () => {
    render(<Pagination currentPage={9} totalPages={3} getHref={getHref} />)

    expect(getLink('Back').getAttribute('href')).toBe('/catalog?page=3')
    expect(screen.queryByRole('link', { name: 'Next' })).toBeNull()
    expect(document.querySelector('[aria-current]')).toBeNull()
  })

  test.each([0, 1])('shows nothing for %i pages', (totalPages) => {
    const { container } = render(
      <Pagination currentPage={1} totalPages={totalPages} getHref={getHref} />,
    )

    expect(container.innerHTML).toBe('')
  })

  test('renders the link component it is given', () => {
    render(
      <Pagination
        as={RouterLink}
        currentPage={2}
        totalPages={3}
        getHref={getHref}
      />,
    )

    const links = screen.getAllByRole('link')

    expect(links.every((link) => link.hasAttribute('data-router'))).toBe(true)
  })

  test.each([
    ['Page 3', 3],
    ['Back', 1],
    ['Next', 3],
  ])('asks for another page with the button %s', (name, page) => {
    const onPageChange = jest.fn()
    render(
      <Pagination currentPage={2} totalPages={3} onPageChange={onPageChange} />,
    )

    fireEvent.click(screen.getByRole('button', { name }))

    expect(onPageChange).toHaveBeenCalledWith(page)
    expect(screen.queryByRole('link')).toBeNull()
  })

  test('marks the current page of the buttons', () => {
    render(
      <Pagination currentPage={2} totalPages={3} onPageChange={() => {}} />,
    )

    const current = screen.getByRole('button', { name: 'Page 2' })

    expect(current.getAttribute('aria-current')).toBe('page')
  })

  test('has no accessibility violations with buttons', async () => {
    const { container } = render(
      <Pagination currentPage={1} totalPages={50} onPageChange={() => {}} />,
    )

    const violations = await findViolations(container)

    expect(violations).toEqual([])
  })

  test('has no accessibility violations', async () => {
    const { container } = render(
      <Pagination currentPage={1} totalPages={50} getHref={getHref} />,
    )

    const violations = await findViolations(container)

    expect(violations).toEqual([])
  })
})
