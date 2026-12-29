import { expect, test } from '@playwright/test'
import { expectNoViolations } from './support/a11y.utils'
import { openPanelSection, signInToPanel } from './support/panel.utils'
import { comeFromOwnAddress } from './support/purchase.utils'

test.beforeEach(({ context }) => comeFromOwnAddress(context))

test('handles in the panel a request sent from the storefront', async ({
  page,
  isMobile,
}) => {
  const email = `lead.${isMobile ? 'phone' : 'desktop'}@example.com`

  await page.goto('/custom-order')
  await page.getByRole('textbox', { name: 'Your name' }).fill('John Doe')
  await page.getByRole('textbox', { name: 'Phone number' }).fill('15550100123')
  await page.getByRole('textbox', { name: 'Email' }).first().fill(email)
  await page.getByRole('textbox', { name: 'Message' }).fill('A pair in size 47')
  await page.getByRole('button', { name: 'Send', exact: true }).click()

  await expect(page.getByRole('textbox', { name: 'Your name' })).toBeHidden()

  await signInToPanel(page)
  await openPanelSection(page, 'Leads', isMobile)
  await page.getByRole('searchbox', { name: 'Search' }).fill(email)

  const rows = page.getByRole('row').filter({ hasText: email })

  await expect(page).toHaveURL(/search=/)
  await expect(rows).toHaveCount(1)

  await expectNoViolations(page)

  await rows.getByRole('link', { name: 'John Doe' }).click()

  await page.getByRole('combobox', { name: 'Status' }).click()
  await page.getByRole('option', { name: 'Completed' }).click()

  const history = page.getByRole('region', { name: 'History' })

  await expect(history).toContainText('Status: New → Completed')

  await expectNoViolations(page)

  await page.getByRole('button', { name: 'Delete', exact: true }).click()

  const dialog = page.getByRole('dialog', { name: 'Delete this custom order?' })

  await expectNoViolations(page)
  await dialog.getByRole('button', { name: 'Delete' }).click()

  await expect(page.getByText('No custom orders match')).toBeVisible()
})
