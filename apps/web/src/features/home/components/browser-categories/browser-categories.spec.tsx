import type { MockLink } from '@apollo/client/testing'
import { MockedProvider } from '@apollo/client/testing/react'
import { describe, expect, test } from '@jest/globals'
import { render, screen } from '@testing-library/react'
import { CategoriesDocument } from '@/shared/graphql/generated'
import { SNEAKERS } from '@/tests/constants'
import { BrowserCategories } from './browser-categories'

function renderWithAnswer(answer: Omit<MockLink.MockedResponse, 'request'>) {
  const mocks = [{ request: { query: CategoriesDocument }, ...answer }]

  render(
    <MockedProvider mocks={mocks}>
      <BrowserCategories />
    </MockedProvider>,
  )
}

describe('BrowserCategories', () => {
  test('shows a spinner, then the categories', async () => {
    renderWithAnswer({ result: { data: { categories: [SNEAKERS] } } })

    expect(screen.getByRole('status').textContent).toBe('Loading')

    const item = await screen.findByRole('listitem')

    expect(item.textContent).toBe('Sneakers')
  })

  test('shows the message of the error', async () => {
    renderWithAnswer({
      result: {
        errors: [
          { message: 'Refused', extensions: { code: 'TOO_MANY_REQUESTS' } },
        ],
      },
    })

    const alert = await screen.findByRole('alert')

    expect(alert.textContent).toBe(
      'Too many requests. Try again a little later.',
    )
  })

  test('says that the API cannot be reached', async () => {
    renderWithAnswer({ error: new TypeError('Failed to fetch') })

    const alert = await screen.findByRole('alert')

    expect(alert.textContent).toBe(
      'The shop cannot be reached. Check the connection and retry.',
    )
  })
})
