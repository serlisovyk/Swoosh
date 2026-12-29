import { expect, test } from '@playwright/test'
import { expectNoViolations } from './support/a11y.utils'
import { openPanelSection, signInToPanel } from './support/panel.utils'
import { comeFromOwnAddress } from './support/purchase.utils'

test.beforeEach(({ context }) => comeFromOwnAddress(context))

test('makes, moves, renames and deletes a category in the panel', async ({
  page,
}, { project, retry }) => {
  const name = `Trail ${project.name} ${retry}`
  const renamed = `Road ${project.name} ${retry}`
  const address = `trail-${project.name}-${retry}`

  await signInToPanel(page)
  await openPanelSection(page, 'Categories', project.name === 'phone')

  const table = page.getByRole('table', { name: 'Categories' })
  const rows = table.getByRole('row')

  await expect(rows.nth(1)).toBeVisible()

  await expectNoViolations(page)

  const create = page.getByRole('button', { name: 'New category' })

  await create.click()

  const form = page.getByRole('dialog', { name: 'New category' })

  await form.getByRole('textbox', { name: 'Name' }).fill(name)

  await expect(form.getByRole('textbox', { name: 'Address' })).toHaveValue(
    address,
  )

  await expectNoViolations(page)

  await form.getByRole('button', { name: 'Create' }).click()

  await expect(rows.last()).toContainText(name)
  await expect(create).toBeFocused()

  const up = page.getByRole('button', { name: `Move ${name} up` })
  const count = (await rows.count()) - 1

  await up.press('Enter')

  await expect(rows.nth(count - 1)).toContainText(name)
  await expect(up).toBeFocused()

  await page.reload()

  await expect(rows.nth(count - 1)).toContainText(name)

  await page.getByRole('button', { name: `Edit ${name}` }).click()

  const change = page.getByRole('dialog', { name: 'Edit category' })

  await change.getByRole('textbox', { name: 'Name' }).fill(renamed)
  await change.getByRole('button', { name: 'Save' }).click()

  await expect(rows.nth(count - 1)).toContainText(renamed)
  await expect(rows.nth(count - 1)).toContainText(address)

  await page.getByRole('button', { name: `Delete ${renamed}` }).click()

  const question = page.getByRole('dialog', { name: `Delete ${renamed}?` })

  await expectNoViolations(page)

  await question.getByRole('button', { name: 'Delete' }).click()

  await expect(rows).toHaveCount(count)
  await expect(table.getByRole('link', { name: renamed })).toBeHidden()
  await expect(
    rows.last().getByRole('button', { name: /^Delete / }),
  ).toBeFocused()
})
