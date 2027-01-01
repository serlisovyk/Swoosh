import { expect, test } from '@playwright/test'
import { expectNoViolations } from './support/a11y.utils'
import { openPanelSection, signInToPanel } from './support/panel.utils'
import {
  openCartWithPair,
  comeFromOwnAddress,
  fillContacts,
  placeOrder,
} from './support/purchase.utils'

test.beforeEach(({ context }) => comeFromOwnAddress(context))

test('keeps in the journal the status changed in the panel', async ({
  page,
  isMobile,
}) => {
  await openCartWithPair(page, 'meadow-runner', '39')
  await page.getByRole('link', { name: 'Checkout' }).click()

  await fillContacts(page, 'john.doe@example.com')
  await page.getByRole('radio', { name: 'In cash on receipt' }).check()
  await placeOrder(page)

  const placed = await page.getByText(/^#\d+$/).innerText()
  const number = placed.slice(1)

  await signInToPanel(page)
  await openPanelSection(page, 'Orders', isMobile)
  await page.getByRole('link', { name: number, exact: true }).click()

  const history = page.getByRole('region', { name: 'History' })

  await expect(history).toContainText('No entries yet')

  await page.getByRole('button', { name: 'Complete', exact: true }).click()
  await page.getByRole('button', { name: 'Complete order' }).click()

  await expect(history).toContainText('Status: Processing → Completed')

  await expectNoViolations(page)

  await openPanelSection(page, 'Journal', isMobile)

  const entry = page.getByRole('row').filter({
    has: page.getByRole('link', { name: `Order ${number}` }),
  })

  await expect(entry).toContainText('John Doe')
  await expect(entry).toContainText('Status: Processing → Completed')

  await expectNoViolations(page)

  await entry.getByRole('link', { name: `Order ${number}` }).click()

  await expect(page.getByRole('heading', { level: 1 })).toHaveText(
    `Order ${number}`,
  )
})
