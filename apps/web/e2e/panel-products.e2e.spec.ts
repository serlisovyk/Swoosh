import { expect, test } from '@playwright/test'
import { expectNoViolations } from './support/a11y.utils'
import { openPanelSection, signInToPanel } from './support/panel.utils'
import { comeFromOwnAddress } from './support/purchase.utils'

test.beforeEach(({ context }) => comeFromOwnAddress(context))

test('adds pairs in the list of products and is refused to take too many', async ({
  page,
}, { project }) => {
  await signInToPanel(page)
  await openPanelSection(page, 'Products', project.name === 'phone')

  const table = page.getByRole('table', { name: 'Products' })

  await page.getByRole('searchbox', { name: 'Search' }).fill('ember')

  await expect(page).toHaveURL(/search=ember/)
  await expect(page.getByText('1 to 1 of 1')).toBeVisible()

  await expectNoViolations(page)

  const toggle = table.getByRole('button', { name: 'Ember Runner' })

  await toggle.press('Enter')

  await expect(toggle).toHaveAttribute('aria-expanded', 'true')

  const editor = page.getByRole('form', { name: 'Stock of Ember Runner' })
  const field = editor
    .getByRole('textbox', { name: /^Change of Black, size/ })
    .first()
  const stock = editor.getByText(/ in stock$/).first()
  const before = Number.parseInt(await stock.innerText(), 10)
  const add = editor
    .getByRole('button', { name: /^Add one to Black, size/ })
    .first()

  await add.click()
  await add.click()

  await expect(editor.getByRole('status').first()).toHaveText(
    `→ Will be ${before + 2}`,
  )

  await editor.getByRole('button', { name: 'Save stock' }).click()

  await expect(stock).toHaveText(`${before + 2} in stock`)
  await expect(field).toHaveValue('')
  await expect(editor).toBeFocused()

  await field.fill(`-${before + 3}`)
  await field.press('Enter')

  await expect(editor.getByText(`Only ${before + 2} in stock`)).toBeVisible()
  await expect(field).toHaveAttribute('aria-invalid', 'true')
  await expect(field).toBeFocused()

  await expectNoViolations(page)

  const overflow = await page.evaluate(
    () => document.documentElement.scrollWidth - window.innerWidth,
  )

  expect(overflow).toBeLessThanOrEqual(0)

  await field.fill('-2')
  await field.press('Enter')

  await expect(stock).toHaveText(`${before} in stock`)

  await page.reload()
  await toggle.click()

  await expect(stock).toHaveText(`${before} in stock`)
})
