import { expect, test } from '@playwright/test'
import { expectNoViolations } from './support/a11y.utils'
import { openPanelSection, signInToPanel } from './support/panel.utils'
import { comeFromOwnAddress, openCartWithPair } from './support/purchase.utils'

test.beforeEach(({ context }) => comeFromOwnAddress(context))

test('makes a promo code in the panel and switches it off', async ({
  page,
  browser,
}, { project, retry }) => {
  const code = `PANEL-${project.name.toUpperCase()}-${retry}`

  await signInToPanel(page)
  await openPanelSection(page, 'Promo codes', project.name === 'phone')

  const table = page.getByRole('table', { name: 'Promo codes' })
  const row = table.getByRole('row').filter({ hasText: code })
  const create = page.getByRole('button', { name: 'New promo code' })

  await expect(table.getByRole('row').nth(1)).toBeVisible()

  await expectNoViolations(page)

  await create.click()

  const form = page.getByRole('dialog', { name: 'New promo code' })

  await form.getByRole('textbox', { name: 'Code' }).fill(code.toLowerCase())
  await form.getByRole('textbox', { name: 'Percent off' }).fill('20')
  await form.getByLabel('Ends').fill('2099-01-15T18:00')

  await expect(form).toContainText('your time.')

  await expectNoViolations(page)

  await form.getByRole('button', { name: 'Create' }).click()

  await expect(row).toContainText('20%')
  await expect(row).toContainText('Active')
  await expect(create).toBeFocused()

  const buyer = await browser.newContext()
  await comeFromOwnAddress(buyer)
  const shop = await buyer.newPage()

  await openCartWithPair(shop, 'meadow-runner', '39')
  await shop.getByRole('textbox', { name: 'Promo code' }).fill(code)
  await shop.getByRole('button', { name: 'Apply promo code' }).click()

  const summary = shop.getByRole('region', { name: 'Summary' })

  await expect(summary).toContainText(`Promo code ${code}−$18`)
  await expect(summary).toContainText('Total$72')

  await row.getByRole('button', { name: `Switch off ${code}` }).press('Enter')

  await expect(row).toContainText('Off')
  await expect(
    row.getByRole('button', { name: `Switch on ${code}` }),
  ).toBeFocused()

  await shop.reload()

  await expect(summary).toContainText('This promo code is switched off.')
  await expect(summary).toContainText('Total$90')

  await buyer.close()
})
