import { use } from 'react'
import { describe, expect, jest, test } from '@jest/globals'
import { render, screen } from '@testing-library/react'

const UNFINISHED = new Promise<never>(() => {})

jest.unstable_mockModule('../shop-contacts', () => ({
  ShopContacts: () => use(UNFINISHED),
}))

const { ContactsScreen } = await import('./contacts-screen')

describe('ContactsScreen', () => {
  test('has its title before the API answers', () => {
    render(<ContactsScreen />)

    const title = screen.getByRole('heading', { level: 1 })

    expect(title.textContent).toBe('Contacts')
    expect(screen.getByText('Loading the shops…')).toBeDefined()
  })
})
