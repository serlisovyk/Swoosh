import { use } from 'react'
import { describe, expect, jest, test } from '@jest/globals'
import { render, screen } from '@testing-library/react'

const UNFINISHED = new Promise<never>(() => {})

jest.unstable_mockModule('../shop-contacts', () => ({
  ShopContacts: () => use(UNFINISHED),
}))

jest.unstable_mockModule('../contact-panel', () => ({
  ContactPanel: () => null,
}))

const { ContactsScreen } = await import('./contacts-screen')

describe('ContactsScreen', () => {
  test('has its title and the question before the API answers', () => {
    render(<ContactsScreen />)

    const title = screen.getByRole('heading', { level: 1 })

    expect(title.textContent).toBe('Contacts')
    expect(screen.getByText('Loading the shops…')).toBeDefined()
    expect(
      screen.getByRole('heading', { name: 'Have a question? Write to us!' }),
    ).toBeDefined()
  })
})
