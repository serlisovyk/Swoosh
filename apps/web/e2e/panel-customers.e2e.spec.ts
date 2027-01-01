import { expect, test } from '@playwright/test'
import { expectNoViolations } from './support/a11y.utils'
import { openPanelSection, signInToPanel } from './support/panel.utils'
import {
  comeFromOwnAddress,
  openCartWithPair,
  placeOrder,
  waitForCaptcha,
} from './support/purchase.utils'

test.beforeEach(({ context }) => comeFromOwnAddress(context))

test('finds a buyer, shows their order and leads back from it', async ({
  page,
  context,
}, { project }) => {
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

  await openCartWithPair(page, 'meadow-runner', '40')
  await page.getByRole('link', { name: 'Checkout' }).click()

  await page.getByRole('radio', { name: 'In cash on receipt' }).check()
  await placeOrder(page)

  const placed = await page.getByText(/^#\d+$/).innerText()
  const number = placed.slice(1)

  await context.clearCookies()
  await signInToPanel(page)

  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Orders')

  await openPanelSection(page, 'Customers', project.name === 'phone')
  await page.getByRole('searchbox', { name: 'Search' }).fill('jane d')

  await expect(page).toHaveURL(/search=jane\+d/)

  const customers = page.getByRole('table', { name: 'Customers' })

  await expect(customers).not.toHaveAttribute('aria-busy', 'true')
  await expect(customers).toContainText('test-customer@example.com')

  await expectNoViolations(page)

  await customers.getByRole('link', { name: 'Jane Doe' }).click()

  const heading = page.getByRole('heading', { level: 1 })
  const orders = page.getByRole('table', { name: 'Orders' })

  await expect(heading).toHaveText('Jane Doe')
  await expect(
    orders.getByRole('row', { name: new RegExp(number) }),
  ).toContainText('Meadow Runner')

  await expectNoViolations(page)

  await orders.getByRole('link', { name: number, exact: true }).click()

  await expect(heading).toHaveText(`Order ${number}`)

  await page.getByRole('link', { name: 'All orders of this customer' }).click()

  await expect(heading).toHaveText('Jane Doe')

  await page.getByRole('link', { name: 'Back to customers' }).click()

  await expect(heading).toHaveText('Customers')
})
