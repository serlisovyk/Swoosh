import { expect, test, type Page } from '@playwright/test'
import { expectNoViolations } from './support/a11y.utils'
import { downloadCsv } from './support/download.utils'
import { openPanelSection, signInToPanel } from './support/panel.utils'
import {
  openCartWithPair,
  comeFromOwnAddress,
  fillContacts,
  placeOrder,
} from './support/purchase.utils'

test.beforeEach(({ context }) => comeFromOwnAddress(context))

async function readCounter(page: Page) {
  const counter = await page.getByText(/^\d+ to \d+ of \d+$/).innerText()

  return Number(counter.split(' ').at(-1))
}

test('downloads the lists of the panel as they are filtered', async ({
  page,
  isMobile,
}) => {
  await openCartWithPair(page, 'meadow-runner', '39')
  await page.getByRole('link', { name: 'Checkout' }).click()

  await fillContacts(page, 'jane.roe@example.com')
  await page.getByRole('radio', { name: 'In cash on receipt' }).check()
  await placeOrder(page)

  await expect(page.getByText(/^#\d+$/)).toBeVisible()

  await signInToPanel(page)
  await openPanelSection(page, 'Orders', isMobile)

  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Orders')

  await page.getByRole('searchbox', { name: 'Search' }).fill('jane.roe@')

  await expect(page).toHaveURL(/search=jane/)
  await expect(page.getByRole('table', { name: 'Orders' })).not.toHaveAttribute(
    'aria-busy',
    'true',
  )

  const orderCount = await readCounter(page)
  const orders = await downloadCsv(page)

  expect(orders.name).toMatch(/^orders-\d{4}-\d{2}-\d{2}\.csv$/)
  expect(orders.text.startsWith('\uFEFFNumber,')).toBe(true)
  expect(orders.text.lastIndexOf('\uFEFF')).toBe(0)
  expect(orders.rows).toHaveLength(orderCount)

  await openPanelSection(page, 'Products', isMobile)
  await page.getByRole('searchbox', { name: 'Search' }).fill('ember')

  await expect(page).toHaveURL(/search=ember/)
  await expect(page.getByText('1 to 1 of 1')).toBeVisible()

  await expectNoViolations(page)

  const products = await downloadCsv(page)

  const names = new Set(products.rows.map((row) => row.split(',')[0]))

  expect(products.name).toMatch(/^products-\d{4}-\d{2}-\d{2}\.csv$/)
  expect(products.text.startsWith('\uFEFFName,')).toBe(true)
  expect([...names]).toEqual(['Ember Runner'])

  await page.getByRole('searchbox', { name: 'Search' }).fill('no such pair')

  await expect(
    page.getByRole('button', { name: 'Download CSV' }),
  ).toBeDisabled()
  await expect(
    page.getByText('There is nothing to download: the list is empty.'),
  ).toBeVisible()

  await expectNoViolations(page)

  const overflow = await page.evaluate(
    () => document.documentElement.scrollWidth - window.innerWidth,
  )

  expect(overflow).toBeLessThanOrEqual(0)
})
