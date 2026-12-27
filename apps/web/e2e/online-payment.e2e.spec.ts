import { expect, test, type Page } from '@playwright/test'
import {
  openCartWithPair,
  comeFromOwnAddress,
  fillContacts,
  placeOrder,
} from './support/purchase.utils'

async function orderOnline(page: Page) {
  await openCartWithPair(page, 'ember-runner', '42')
  await page.getByRole('link', { name: 'Checkout' }).click()

  await fillContacts(page, 'john.doe@example.com')
  await page.getByRole('radio', { name: 'Online by card' }).check()
  await placeOrder(page)

  await expect(page.getByText('Total: $120.00')).toBeVisible()
}

async function expectPaid(page: Page) {
  await expect(
    page.getByText('The payment has arrived. Your order is paid.'),
  ).toBeVisible()
}

test.beforeEach(({ context }) => comeFromOwnAddress(context))

test('takes an online payment', async ({ page }) => {
  await orderOnline(page)

  await page.getByRole('button', { name: 'Pay', exact: true }).click()

  await expectPaid(page)
})

test('lets a cancelled payment be made again', async ({ page }) => {
  await orderOnline(page)

  await page.getByRole('button', { name: 'Go back' }).click()

  await expect(page.getByText(/^Your order is not paid yet/)).toBeVisible()

  await page.getByRole('button', { name: 'Pay now' }).click()
  await page.getByRole('button', { name: 'Pay', exact: true }).click()

  await expectPaid(page)
})
