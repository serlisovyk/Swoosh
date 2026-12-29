import { expect, test } from '@playwright/test'
import { expectNoViolations } from './support/a11y.utils'
import { signInToPanel } from './support/panel.utils'
import {
  openCartWithPair,
  comeFromOwnAddress,
  fillContacts,
  placeOrder,
} from './support/purchase.utils'

test.beforeEach(({ context }) => comeFromOwnAddress(context))

test('sends and completes in the panel an order placed on the storefront', async ({
  page,
}) => {
  await openCartWithPair(page, 'meadow-runner', '39')
  await page.getByRole('link', { name: 'Checkout' }).click()

  await fillContacts(page, 'john.doe@example.com')
  await page.getByRole('radio', { name: 'In cash on receipt' }).check()
  await placeOrder(page)

  const placed = await page.getByText(/^#\d+$/).innerText()
  const number = placed.slice(1)

  await signInToPanel(page)

  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Orders')

  await expectNoViolations(page)

  await page.getByRole('link', { name: number, exact: true }).click()

  await expect(page.getByRole('heading', { level: 1 })).toHaveText(
    `Order ${number}`,
  )

  await expectNoViolations(page)

  await page.getByRole('button', { name: 'Ready for pickup' }).click()

  const sending = page.getByRole('dialog', {
    name: `Mark order ${number} as ready for pickup?`,
  })

  await expect(sending).toContainText('The buyer gets a letter')

  await sending.getByRole('button', { name: 'Mark as ready' }).click()

  await expect(sending).toBeHidden()
  await expect(
    page.getByText(/^Ready for pickup .+ by John Doe$/),
  ).toBeVisible()
  await expect(
    page.getByRole('button', { name: 'Ready for pickup' }),
  ).toBeHidden()

  await page.getByRole('link', { name: 'Back to orders' }).click()
  await page.getByRole('link', { name: /^Sent \d+$/ }).click()

  await expect(page).toHaveURL(/status=sent/)
  await expect(page.getByRole('table', { name: 'Orders' })).not.toHaveAttribute(
    'aria-busy',
    'true',
  )

  await expect(
    page.getByRole('row', { name: new RegExp(number) }),
  ).toContainText('Ready for pickup')

  await expectNoViolations(page)

  await page.getByRole('link', { name: number, exact: true }).click()
  await page.getByRole('button', { name: 'Complete', exact: true }).click()

  const dialog = page.getByRole('dialog', { name: `Complete order ${number}?` })

  await expect(dialog).toContainText('This can not be undone.')

  await expectNoViolations(page)

  await dialog.getByRole('button', { name: 'Complete order' }).click()

  await expect(dialog).toBeHidden()
  await expect(page.getByText(/^Completed .+ by John Doe$/)).toBeVisible()
  await expect(
    page.getByRole('button', { name: 'Complete', exact: true }),
  ).toBeHidden()

  await page.getByRole('link', { name: 'Back to orders' }).click()
  await page.getByRole('link', { name: /^All \d+$/ }).click()

  await expect(
    page.getByRole('row', { name: new RegExp(number) }),
  ).toContainText('Completed')
})
