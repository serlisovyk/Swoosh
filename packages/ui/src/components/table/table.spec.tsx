import { describe, expect, jest, test } from '@jest/globals'
import { fireEvent, render, screen } from '@testing-library/react'
import { findViolations } from '@ui/tests/utils/accessibility'
import type { TableColumn, TableProps } from '@ui/types'
import { Table } from '.'

interface Pair {
  id: string
  name: string
  price: number
}

const COLUMNS: TableColumn<Pair>[] = [
  {
    id: 'name',
    header: 'Name',
    isSortable: true,
    renderCell: (pair) => pair.name,
  },
  {
    id: 'price',
    header: 'Price',
    isSortable: true,
    isAlignedRight: true,
    renderCell: (pair) => `$${pair.price}`,
  },
  { id: 'note', header: 'Note', renderCell: () => 'New' },
]

const PAIRS: Pair[] = [
  { id: '1', name: 'Harbor Low', price: 139 },
  { id: '2', name: 'Court High', price: 99 },
]

function renderTable(props: Partial<TableProps<Pair>> = {}) {
  return render(
    <Table aria-label="Pairs" columns={COLUMNS} rows={PAIRS} {...props} />,
  )
}

function getHeader(name: string) {
  return screen.getByRole('columnheader', { name })
}

function getBodyRows() {
  return screen.getAllByRole('row').slice(1)
}

function getAnnouncement(container: HTMLElement) {
  return container.querySelector('[aria-live="polite"]')
}

function getSkeletonRows(container: HTMLElement) {
  return container.querySelectorAll('tbody tr[aria-hidden="true"]')
}

describe('Table', () => {
  test('shows a row of cells for each row under the headers', () => {
    renderTable()

    const rows = getBodyRows()
    const cells = screen.getAllByRole('cell').slice(0, COLUMNS.length)

    expect(screen.getByRole('table', { name: 'Pairs' })).toBeDefined()
    expect(cells.map((cell) => cell.textContent)).toEqual([
      'NameHarbor Low',
      'Price$139',
      'NoteNew',
    ])
    expect(rows.map((row) => row.textContent)).toEqual([
      expect.stringContaining('Harbor Low'),
      expect.stringContaining('Court High'),
    ])
  })

  test('marks only the sorted header', () => {
    renderTable({ sort: { columnId: 'price', direction: 'ascending' } })

    expect(getHeader('Price').getAttribute('aria-sort')).toBe('ascending')
    expect(getHeader('Name').hasAttribute('aria-sort')).toBe(false)
    expect(getHeader('Note').hasAttribute('aria-sort')).toBe(false)
  })

  test('has a button only in the header of a sortable column', () => {
    renderTable()

    const buttons = screen.getAllByRole('button')

    expect(buttons.map((button) => button.textContent)).toEqual([
      'Name',
      'Price',
    ])
  })

  test.each([
    ['Price', { columnId: 'price', direction: 'ascending' }],
    ['Name', { columnId: 'name', direction: 'descending' }],
  ])('asks for another sorting by a press on %s', (name, nextSort) => {
    const onSortChange = jest.fn()

    renderTable({
      sort: { columnId: 'price', direction: 'descending' },
      onSortChange,
    })

    fireEvent.click(screen.getByRole('button', { name }))

    expect(onSortChange).toHaveBeenCalledWith(nextSort)
  })

  test('shows rows of a skeleton while the first ones load', () => {
    const { container } = renderTable({ rows: [], isLoading: true })

    expect(getSkeletonRows(container).length).toBeGreaterThan(0)
    expect(screen.getByRole('table').getAttribute('aria-busy')).toBe('true')
    expect(getAnnouncement(container)?.textContent).toBe('Loading')
  })

  test('keeps the old rows while the next ones load', () => {
    const { container } = renderTable({ isLoading: true })

    expect(getSkeletonRows(container).length).toBe(0)
    expect(getBodyRows()).toHaveLength(2)
    expect(screen.getByRole('table').getAttribute('aria-busy')).toBe('true')
    expect(getAnnouncement(container)?.textContent).toBe('Loading')
  })

  test('says nothing about loaded rows', () => {
    const { container } = renderTable()

    expect(screen.getByRole('table').hasAttribute('aria-busy')).toBe(false)
    expect(getAnnouncement(container)?.textContent).toBe('')
  })

  test('announces a notice in place of the rows', () => {
    const { container, rerender } = renderTable()

    const announcement = getAnnouncement(container)

    rerender(
      <Table
        aria-label="Pairs"
        columns={COLUMNS}
        rows={PAIRS}
        notice="No pairs match"
      />,
    )

    expect(getAnnouncement(container)).toBe(announcement)
    expect(announcement?.textContent).toBe('No pairs match')
    expect(screen.queryByRole('cell')).toBeNull()
  })

  test('does not show the notice while rows load', () => {
    const { container } = renderTable({
      rows: [],
      notice: 'No pairs match',
      isLoading: true,
    })

    expect(screen.queryByText('No pairs match')).toBeNull()
    expect(getSkeletonRows(container).length).toBeGreaterThan(0)
  })

  test.each([
    ['rows', {}],
    ['a skeleton', { rows: [], isLoading: true }],
    ['a notice', { rows: [], notice: <button type="button">Retry</button> }],
  ])('has no accessibility violations with %s', async (_state, props) => {
    const { container } = renderTable({
      sort: { columnId: 'price', direction: 'descending' },
      ...props,
    })

    const violations = await findViolations(container)

    expect(violations).toEqual([])
  })

  test('draws the details of a row right under it', async () => {
    const { container } = renderTable({
      renderDetails: (pair) => pair.id === '1' && <p>Details of {pair.name}</p>,
    })

    const rows = getBodyRows()
    const cell = screen.getByText('Details of Harbor Low').closest('td')

    expect(rows).toHaveLength(3)
    expect(rows[1]?.textContent).toBe('Details of Harbor Low')
    expect(rows[2]?.textContent).toContain('Court High')
    expect(cell?.colSpan).toBe(COLUMNS.length)
    expect(await findViolations(container)).toEqual([])
  })
})
