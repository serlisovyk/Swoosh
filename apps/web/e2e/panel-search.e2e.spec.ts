import { expect, test } from '@playwright/test'
import { expectNoViolations } from './support/a11y.utils'
import { signInToPanel } from './support/panel.utils'
import {
  comeFromOwnAddress,
  fillContacts,
  openCartWithPair,
  placeOrder,
} from './support/purchase.utils'
import { PANEL_URL } from './support/panel.constants'

test.beforeEach(({ context }) => comeFromOwnAddress(context))

test('opens an order by its number with the keyboard only', async ({
  page,
}) => {
  await openCartWithPair(page, 'meadow-runner', '40')
  await page.getByRole('link', { name: 'Checkout' }).click()

  await fillContacts(page, 'search@example.com')
  await page.getByRole('radio', { name: 'In cash on receipt' }).check()
  await placeOrder(page)

  const placed = await page.getByText(/^#\d+$/).innerText()
  const number = placed.slice(1)

  await signInToPanel(page)

  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Orders')

  await page.goto(`${PANEL_URL}/journal`)

  const button = page.getByRole('button', { name: 'Search' })
  const dialog = page.getByRole('dialog', { name: 'Search' })
  const field = page.getByRole('combobox', { name: 'Search for' })

  await button.focus()
  await page.keyboard.press('Control+k')

  await expect(field).toBeFocused()

  await page.keyboard.press('Escape')

  await expect(dialog).toBeHidden()
  await expect(button).toBeFocused()
  await expect(button).toHaveAttribute('aria-expanded', 'false')

  await page.keyboard.press('Control+k')
  await page.keyboard.type(number)

  const found = dialog.getByRole('option', { name: `Order ${number}` })

  await expect(found).toHaveAttribute('aria-selected', 'true')

  await expectNoViolations(page)

  await page.keyboard.press('Enter')

  await expect(dialog).toBeHidden()
  await expect(page.getByRole('heading', { level: 1 })).toHaveText(
    `Order ${number}`,
  )
})
