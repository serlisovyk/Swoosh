import { beforeAll, describe, expect, test } from '@jest/globals'
import { fireEvent, render, screen, within } from '@testing-library/react'
import { installDialogStubs } from '@/tests/utils'
import { SizeGuide } from './size-guide'

describe('SizeGuide', () => {
  beforeAll(installDialogStubs)

  test('opens the size table and closes it', () => {
    render(<SizeGuide />)

    fireEvent.click(screen.getByRole('button', { name: 'Size guide' }))

    const dialog = screen.getByRole('dialog', { name: 'Size guide' })
    const table = within(dialog).getByRole('table')
    const headers = within(table).getAllByRole('columnheader')

    expect(headers.map((header) => header.textContent)).toEqual([
      'Foot length, cm',
      'EU',
      'US',
    ])
    expect(within(table).getByRole('row', { name: '28 44 10.5' })).toBeTruthy()
    expect(within(table).getByRole('row', { name: '17 28 11C' })).toBeTruthy()

    fireEvent.click(within(dialog).getByRole('button', { name: 'Close' }))

    expect(screen.queryByRole('dialog')).toBeNull()
  })
})
