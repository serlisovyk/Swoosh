import { expect, test } from '@playwright/test'
import { expectNoViolations } from './support/a11y.utils'
import {
  openCartWithPair,
  comeFromOwnAddress,
  fillContacts,
  placeOrder,
  waitForCaptcha,
} from './support/purchase.utils'

test.beforeEach(({ context }) => comeFromOwnAddress(context))

test('takes the order of a guest who pays on receipt', async ({ page }) => {
  await openCartWithPair(page, 'cobalt-high', '43')
  await page.getByRole('link', { name: 'Checkout' }).click()

  await fillContacts(page, 'john.doe@example.com')

  await expect(
    page.getByRole('radio', { name: 'Pickup from a shop — Free' }),
  ).toBeChecked()

  await page.getByRole('radio', { name: 'In cash on receipt' }).check()
  await placeOrder(page)

  await expect(page.getByRole('heading', { level: 1 })).toHaveText(
    'Order placed',
  )

  await expect(
    page.getByText('Thank you! Your order has been placed.'),
  ).toBeVisible()

  await expect(page.getByText(/^#\d+$/)).toBeVisible()

  await expect(
    page.getByRole('banner').getByRole('link', { name: 'Cart', exact: true }),
  ).toBeVisible()
})

test('takes the order of a buyer with a promo code and a courier', async ({
  page,
}) => {
  await page.goto('/sign-in')
  await waitForCaptcha(page)

  const signIn = page.getByRole('main')

  await signIn
    .getByRole('textbox', { name: 'Email' })
    .fill('test-customer@example.com')
  await signIn
    .getByRole('textbox', { name: 'Password' })
    .fill('a-password-of-the-browser-tests')

  await page.getByRole('button', { name: 'Sign in to account' }).click()

  await expect(page).toHaveURL(/\/account/)

  await openCartWithPair(page, 'meadow-runner', '39')
  await page.getByRole('textbox', { name: 'Promo code' }).fill('TEST10')

  await page.getByRole('button', { name: 'Apply promo code' }).click()

  const summary = page.getByRole('region', { name: 'Summary' })

  await expect(summary).toContainText('Promo code TEST10−$9')
  await expect(summary).toContainText('Total$81')

  await expectNoViolations(page)

  await page.getByRole('link', { name: 'Checkout' }).click()

  await expect(page.getByRole('textbox', { name: 'First name' })).toHaveValue(
    'Jane',
  )

  await page.getByRole('radio', { name: /^Courier/ }).check()
  await page.getByRole('textbox', { name: 'Region' }).fill('Central')
  await page.getByRole('textbox', { name: 'City' }).fill('Springfield')
  await page.getByRole('textbox', { name: 'Street' }).fill('Garden Street')
  await page.getByRole('textbox', { name: 'Postal code' }).fill('12345')
  await page.getByRole('textbox', { name: 'House, apartment' }).fill('37/2')

  await expect(page.getByRole('form', { name: 'Order' })).toContainText(
    'Total$91',
  )

  await expectNoViolations(page)

  await placeOrder(page)

  await expect(page.getByRole('heading', { level: 1 })).toHaveText(
    'Order placed',
  )

  const number = await page.getByText(/^#\d+$/).innerText()

  await page.goto('/account/orders')
  await page.getByRole('link', { name: `View order ${number}` }).click()

  await expect(
    page.getByRole('heading', { name: `Order ${number}` }),
  ).toBeVisible()

  await expectNoViolations(page)
})
