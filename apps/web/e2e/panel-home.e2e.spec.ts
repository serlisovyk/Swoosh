import { expect, test, type Page } from '@playwright/test'
import { expectNoViolations } from './support/a11y.utils'
import { signInToPanel } from './support/panel.utils'
import {
  openCartWithPair,
  comeFromOwnAddress,
  fillContacts,
  placeOrder,
} from './support/purchase.utils'

test.beforeEach(({ context }) => comeFromOwnAddress(context))

function readOverflow(page: Page) {
  return page.evaluate(() => {
    const { scrollWidth, clientWidth } = document.documentElement

    return scrollWidth - clientWidth
  })
}

test('shows on the home page what waits and how the shop is doing', async ({
  page,
  isMobile,
}) => {
  if (isMobile) await page.setViewportSize({ width: 360, height: 740 })

  await openCartWithPair(page, 'meadow-runner', '39')
  await page.getByRole('link', { name: 'Checkout' }).click()

  await fillContacts(page, 'home@example.com')
  await page.getByRole('radio', { name: 'In cash on receipt' }).check()
  await placeOrder(page)

  await expect(page.getByText(/^#\d+$/)).toBeVisible()

  await signInToPanel(page)

  const attention = page.getByRole('region', { name: 'Needs attention' })
  const statistics = page.getByRole('region', {
    name: 'How the shop is doing',
  })
  const ordersToSend = attention.getByRole('link', { name: /Orders to send$/ })
  const chart = statistics.getByRole('application', { name: 'Revenue by day' })

  await expect(ordersToSend).toBeVisible()
  await expect(chart).toBeVisible()

  await expectNoViolations(page)

  const longest = statistics.getByRole('link', { name: '90 days' })
  await longest.click()

  await expect(statistics.getByText(/^Previous 90 days/).first()).toBeVisible()

  expect(await readOverflow(page)).toBeLessThanOrEqual(0)

  await longest.focus()
  await page.keyboard.press('Tab')

  await expect(chart).toBeFocused()

  const tooltip = statistics.getByRole('status').filter({ hasText: 'Revenue' })

  await expect(tooltip).toBeVisible()

  const firstDay = await tooltip.innerText()
  await page.keyboard.press('ArrowRight')

  await expect(tooltip).not.toHaveText(firstDay, { useInnerText: true })

  for (let step = 0; step < 88; step += 1) {
    await page.keyboard.press('ArrowRight')
  }

  await expect(tooltip).toContainText('Today, not over yet')
  expect(await readOverflow(page)).toBeLessThanOrEqual(0)

  await statistics.getByText('Show the numbers as a table').click()

  await expect(
    statistics.getByRole('table', { name: 'Numbers by day' }),
  ).toBeVisible()

  await expectNoViolations(page)

  const counted = await ordersToSend.innerText()
  const count = Number.parseInt(counted, 10)
  await ordersToSend.click()

  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Orders')
  await expect(
    page.getByText(new RegExp(`^1 to \\d+ of ${count}$`)),
  ).toBeVisible()
})
