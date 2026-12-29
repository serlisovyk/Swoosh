import { describe, expect, test } from '@jest/globals'
import { OrderStatus } from '@/shared/graphql/generated'
import { readOrdersAddress, toOrdersInput } from './orders-address.utils'

function read(query: string) {
  return readOrdersAddress(new URLSearchParams(query))
}

const EMPTY_ADDRESS = {
  status: '',
  search: '',
  payment: '',
  delivery: '',
  sort: '',
}

describe('readOrdersAddress', () => {
  test('reads every parameter', () => {
    const address = read(
      'status=completed&search=anna&payment=refund-failed&delivery=pickup&sort=total-asc',
    )

    expect(address).toEqual({
      status: 'completed',
      search: 'anna',
      payment: 'refund-failed',
      delivery: 'pickup',
      sort: 'total-asc',
    })
  })

  test.each([
    '',
    'status=shipped&payment=bitcoin&delivery=drone&sort=price&search=%20',
    'status=PROCESSING&payment=PAID&delivery=Courier&sort=newest',
  ])('drops what the panel does not know: "%s"', (query) => {
    expect(read(query)).toEqual(EMPTY_ADDRESS)
  })
})

describe('toOrdersInput', () => {
  test('asks for the newest of all orders by default', () => {
    expect(toOrdersInput(EMPTY_ADDRESS, 1)).toEqual({
      page: 1,
      pageSize: 20,
      sort: 'NUMBER_DESC',
    })
  })

  test('names what is chosen as the API does', () => {
    const input = toOrdersInput(
      read(
        'status=cancelled&search=10214&payment=refunded&delivery=courier&sort=oldest',
      ),
      3,
    )

    expect(input).toEqual({
      page: 3,
      pageSize: 20,
      sort: 'NUMBER_ASC',
      status: 'CANCELLED',
      search: '10214',
      paymentStatus: 'REFUNDED',
      deliveryMethod: 'COURIER',
    })
  })

  test('asks for the sent orders of their tab', () => {
    const input = toOrdersInput(read('status=sent'), 1)

    expect(input).toMatchObject({ status: OrderStatus.SENT })
  })

  test.each([
    ['paid', { paymentStatus: 'PAID' }],
    ['unpaid', { paymentStatus: 'UNPAID' }],
    ['refunding', { paymentStatus: 'REFUNDING' }],
    ['refund-failed', { paymentStatus: 'REFUND_FAILED' }],
    ['cash', { paymentMethod: 'CASH' }],
    ['card', { paymentMethod: 'CARD_ON_RECEIPT' }],
  ])('filters the payment "%s"', (payment, filter) => {
    expect(toOrdersInput({ ...EMPTY_ADDRESS, payment }, 1)).toMatchObject(
      filter,
    )
  })
})
