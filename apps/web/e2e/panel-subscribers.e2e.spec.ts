import { expect, test } from '@playwright/test'
import { expectNoViolations } from './support/a11y.utils'
import { downloadCsv } from './support/download.utils'
import { openPanelSection, signInToPanel } from './support/panel.utils'
import { comeFromOwnAddress } from './support/purchase.utils'

test.beforeEach(({ context }) => comeFromOwnAddress(context))

test('finds an address left on the site and deletes it', async ({ page }, {
  project,
  retry,
}) => {
  const mark = `news-${project.name}-${retry}`
  const kept = `${mark}-first@example.com`
  const removed = `${mark}-second@example.com`

  for (const email of [kept, removed]) {
    await page.goto('/')

    const footer = page.getByRole('contentinfo')

    await footer.getByRole('textbox', { name: 'Email' }).fill(email)
    await footer.getByRole('button', { name: 'Subscribe' }).click()

    await expect(footer.getByRole('status')).toHaveText(
      'Thank you for subscribing!',
    )
  }

  await signInToPanel(page)
  await openPanelSection(page, 'Subscribers', project.name === 'phone')
  await page.getByRole('searchbox', { name: 'Search' }).fill(mark.toUpperCase())

  await expect(page).toHaveURL(/search=NEWS-/)

  const table = page.getByRole('table', { name: 'Subscribers' })
  const rows = table.getByRole('row', { name: new RegExp(mark) })
  const note = page.getByText(
    'The file has all subscribers, not only the found ones.',
  )

  await expect(table).not.toHaveAttribute('aria-busy', 'true')
  await expect(rows).toHaveCount(2)
  await expect(note).toBeVisible()

  await expectNoViolations(page)

  await table.getByRole('button', { name: `Delete ${removed}` }).click()

  const question = page.getByRole('dialog', { name: `Delete ${removed}?` })

  await expectNoViolations(page)

  await question.getByRole('button', { name: 'Delete' }).click()

  await expect(rows).toHaveCount(1)
  await expect(
    table.getByRole('button', { name: `Delete ${kept}` }),
  ).toBeFocused()

  const file = await downloadCsv(page)

  expect(file.name).toMatch(/^subscribers-\d{4}-\d{2}-\d{2}\.csv$/)
  expect(file.text).toContain(kept)
  expect(file.text).not.toContain(removed)

  const overflow = await page.evaluate(
    () => document.documentElement.scrollWidth - window.innerWidth,
  )

  expect(overflow).toBeLessThanOrEqual(0)
})
