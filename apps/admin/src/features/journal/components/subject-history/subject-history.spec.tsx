import {
  afterEach,
  beforeAll,
  describe,
  expect,
  jest,
  test,
} from '@jest/globals'
import {
  cleanup,
  fireEvent,
  screen,
  waitFor,
  within,
} from '@testing-library/react'
import { API_FAILURE_CODE } from '@swoosh/shared'
import {
  JournalAction,
  JournalField,
  OrderStatus,
  PaymentMethod,
  PaymentStatus,
} from '@/shared/graphql/generated'
import { enterGuestView } from '@/shared/session'
import {
  createJournalAnswer,
  createJournalChange,
  createJournalEntry,
  createOrderAnswer,
  createRefusal,
  forgetGuestView,
  installDialogStubs,
  installPopoverStubs,
  renderPanel,
  stubGuestApi,
  stubOrderApi,
} from '@/tests/utils'

const CASH_ORDER = { paymentMethod: PaymentMethod.CASH, paymentStatus: null }

async function findHistory() {
  return within(await screen.findByRole('region', { name: 'History' }))
}

function openOrder() {
  return renderPanel('/orders/order-10214')
}

describe('SubjectHistory', () => {
  beforeAll(installDialogStubs)

  beforeAll(installPopoverStubs)

  afterEach(async () => {
    cleanup()
    jest.restoreAllMocks()
    await forgetGuestView()
  })

  test('shows the latest entries of the order, as the API orders them', async () => {
    const api = stubOrderApi()
    api.journal.mockReturnValue(
      createJournalAnswer([
        createJournalEntry({
          id: '2',
          author: null,
          action: JournalAction.ORDER_PAYMENT_CHANGED,
          changes: [
            createJournalChange({
              field: JournalField.PAYMENT_STATUS,
              before: PaymentStatus.REFUNDING,
              after: PaymentStatus.REFUNDED,
            }),
          ],
        }),
        createJournalEntry(),
      ]),
    )

    openOrder()

    const history = await findHistory()
    const [first, second] = await history.findAllByRole('listitem', {
      name: /changed/,
    })

    if (!first || !second) throw new Error('Two entries are expected')

    expect(within(first).getByText('Payment changed')).toBeDefined()
    expect(within(first).getByText(/Shop$/)).toBeDefined()
    expect(
      within(first).getByText('Payment: Being refunded → Refunded'),
    ).toBeDefined()
    expect(
      within(second).getByText(/^Dec 28, 2026, 2:10\sPM · Maria$/),
    ).toBeDefined()
    expect(api.journal).toHaveBeenCalledWith({
      input: { subjectId: 'order-10214', page: 1, pageSize: 20 },
    })
  })

  test('says that there are no entries yet', async () => {
    stubOrderApi()

    openOrder()

    const history = await findHistory()

    expect(await history.findByText('No entries yet')).toBeDefined()
  })

  test('retries a history that failed', async () => {
    const api = stubOrderApi()
    api.journal
      .mockReturnValueOnce(createRefusal(API_FAILURE_CODE.INTERNAL))
      .mockReturnValue(createJournalAnswer())

    openOrder()

    const history = await findHistory()

    fireEvent.click(await history.findByRole('button', { name: 'Try again' }))

    expect(await history.findByText('Status changed')).toBeDefined()
  })

  test('reads the history anew once the status changes', async () => {
    const api = stubOrderApi(createOrderAnswer(CASH_ORDER))
    api.changeStatus.mockReturnValue({
      data: {
        changeOrderStatus: {
          __typename: 'AdminOrder',
          id: 'order-10214',
          status: OrderStatus.COMPLETED,
          statusChangedAt: new Date('2026-12-28T14:10:00').toISOString(),
          statusChangedBy: null,
          paymentStatus: null,
        },
      },
    })

    openOrder()

    const history = await findHistory()

    await history.findByText('No entries yet')
    api.journal.mockReturnValue(createJournalAnswer())

    fireEvent.click(screen.getByRole('button', { name: 'Complete' }))
    fireEvent.click(screen.getByRole('button', { name: 'Complete order' }))

    expect(
      await (await findHistory()).findByText('Status changed'),
    ).toBeDefined()
  })

  test('reads the history anew once the note changes', async () => {
    const api = stubOrderApi()
    api.changeNote.mockReturnValue({
      data: {
        changeOrderNote: {
          __typename: 'AdminOrder',
          id: 'order-10214',
          note: 'Call first',
          noteVersion: 2,
        },
      },
    })

    openOrder()

    await (await findHistory()).findByText('No entries yet')
    fireEvent.change(
      screen.getByRole('textbox', { name: 'Note of the staff' }),
      {
        target: { value: 'Call first' },
      },
    )
    fireEvent.click(screen.getByRole('button', { name: 'Save' }))

    await waitFor(() => expect(api.journal).toHaveBeenCalledTimes(2))
  })

  test('shows a guest no history', async () => {
    const api = stubGuestApi()
    enterGuestView()

    openOrder()

    await screen.findByRole('heading', { level: 1, name: 'Order 10214' })

    expect(screen.queryByRole('region', { name: 'History' })).toBeNull()
    expect(api.getOperationNames()).not.toContain('Journal')
  })
})
