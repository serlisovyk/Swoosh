import { describe, expect, jest, test } from '@jest/globals'
import { render } from '@testing-library/react'
import { DELIVERY } from '@/tests/constants'
import type { getDelivery } from '../../../../api'

const readDelivery = jest.fn<typeof getDelivery>()

jest.unstable_mockModule('../../../../api', () => ({
  getDelivery: readDelivery,
}))

const { CourierTerms } = await import('./courier-terms')

describe('CourierTerms', () => {
  test('names the price of the courier and when it is free', async () => {
    readDelivery.mockResolvedValue(DELIVERY)

    const { container } = render(await CourierTerms())

    expect(container.textContent).toBe(
      'The courier costs $12.50 and is free when your items come to $200 or more after discounts.',
    )
  })

  test.each([
    ['the courier costs nothing', { courierPrice: 0 }],
    ['the courier is free from $0', { freeCourierFrom: 0 }],
  ])('says that the courier is free when %s', async (_, prices) => {
    readDelivery.mockResolvedValue({ ...DELIVERY, ...prices })

    const { container } = render(<>{await CourierTerms()}</>)

    expect(container.textContent).toBe('The courier is free.')
  })

  test('says nothing about a price when the API cannot be read', async () => {
    readDelivery.mockResolvedValue(undefined)

    const { container } = render(await CourierTerms())

    expect(container.textContent).toBe('')
  })
})
