import { expect, test } from '@playwright/test'
import { expectNoViolations } from './support/a11y.utils'
import { openPanelSection, signInToPanel } from './support/panel.utils'
import { comeFromOwnAddress } from './support/purchase.utils'

test.beforeEach(({ context }) => comeFromOwnAddress(context))

test('creates a product in the panel, sells it and takes it off sale', async ({
  page,
}, { project, retry }) => {
  const name = `Panel Sneaker ${project.name} ${retry}`

  await signInToPanel(page)
  await openPanelSection(page, 'Products', project.name === 'phone')
  await page.getByRole('link', { name: 'New product' }).click()

  await page.getByRole('textbox', { name: 'Name' }).fill(name)
  await page
    .getByRole('textbox', { name: 'Description' })
    .fill('A pair made by the browser tests.')
  await page.getByRole('combobox', { name: 'Category' }).click()
  await page.getByRole('option', { name: 'Running' }).click()
  await page.getByRole('combobox', { name: 'Gender' }).click()
  await page.getByRole('option', { name: 'Unisex' }).click()
  await page.getByRole('textbox', { name: /^Price/ }).fill('99.90')
  await page
    .getByRole('textbox', { name: 'Color 1', exact: true })
    .fill('Black')
  await page.getByRole('textbox', { name: 'Sizes of color 1' }).fill('40, 41')

  await expectNoViolations(page)

  await page.getByRole('button', { name: 'Create draft' }).click()

  const heading = page.getByRole('heading', { level: 1 })

  await expect(heading).toHaveText(name)

  const state = page.getByRole('region', { name: 'State' })
  const stock = page.getByRole('form', { name: `Stock of ${name}` })

  await expect(state).toContainText('Draft')

  await stock.getByRole('button', { name: 'Add one to Black, size 40' }).click()
  await stock.getByRole('button', { name: 'Save stock' }).click()

  await expect(stock.getByText('1 in stock')).toBeVisible()

  await expectNoViolations(page)

  const overflow = await page.evaluate(
    () => document.documentElement.scrollWidth - window.innerWidth,
  )

  expect(overflow).toBeLessThanOrEqual(0)

  await state.getByRole('button', { name: 'Publish' }).click()
  await page
    .getByRole('dialog', { name: 'Publish without photos?' })
    .getByRole('button', { name: 'Publish' })
    .click()

  await expect(state).toContainText('On sale')

  const sheet = page.getByRole('region', { name: 'Printed card' })

  await expect(sheet).toBeHidden()

  await page.emulateMedia({ media: 'print' })

  await expect(sheet.getByRole('heading', { name })).toBeVisible()
  await expect(sheet).toContainText('99.90')
  await expect(page.getByRole('textbox')).toHaveCount(0)
  await expect(page.getByRole('button')).toHaveCount(0)
  await expect(page.getByRole('navigation')).toBeHidden()

  await page.emulateMedia({ media: 'screen' })

  const address = page.url()
  const link = state.getByRole('link', { name: 'Open on the site' })
  const siteAddress = await link.getAttribute('href')

  await page.goto(siteAddress ?? '')

  await expect(heading).toHaveText(name)

  await page.goto(address)

  await state.getByRole('button', { name: 'Take off sale' }).click()

  await expect(state).toContainText('Withdrawn')

  await state.getByRole('link', { name: 'Duplicate' }).click()

  const nameField = page.getByRole('textbox', { name: 'Name' })

  await expect(nameField).toBeFocused()
  await expect(nameField).toHaveValue(name)
  await expect(page.getByRole('textbox', { name: 'Address' })).toHaveValue('')
  await expect(page.getByRole('combobox', { name: 'Category' })).toContainText(
    'Running',
  )

  await expectNoViolations(page)

  await page.goBack()

  await expect(heading).toHaveText(name)

  await page.getByRole('textbox', { name: 'Name' }).fill(`${name} changed`)
  await page.getByRole('link', { name: 'Back to products' }).click()

  const question = page.getByRole('dialog', { name: 'Leave without saving?' })

  await question.getByRole('button', { name: 'Leave' }).click()

  await expect(page.getByRole('table', { name: 'Products' })).toBeVisible()
})
