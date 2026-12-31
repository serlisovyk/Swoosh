import { expect, test } from '@playwright/test'
import { expectNoViolations } from './support/a11y.utils'
import { openPanelSection, signInToPanel } from './support/panel.utils'
import { comeFromOwnAddress } from './support/purchase.utils'
import { PANEL_URL } from './support/panel.constants'

const DRAFTS = {
  desktop: { title: 'Care in spring', slug: 'care-in-spring', topic: 'tips' },
  phone: { title: 'Care in winter', slug: 'care-in-winter', topic: 'reviews' },
}

test.beforeEach(({ context }) => comeFromOwnAddress(context))

test('publishes a draft in the panel and takes it off the site', async ({
  page,
}, { project }) => {
  const isPhone = project.name === 'phone'
  const { title, slug, topic } = isPhone ? DRAFTS.phone : DRAFTS.desktop

  await signInToPanel(page)
  await openPanelSection(page, 'Blog', isPhone)

  const table = page.getByRole('table', { name: 'Articles' })
  const row = table.getByRole('row').filter({ hasText: title })

  await expect(row).toContainText('Draft')

  await expectNoViolations(page)

  await row.getByRole('button', { name: `Publish ${title}` }).click()

  const publication = page.getByRole('dialog', { name: `Publish “${title}”?` })

  await expectNoViolations(page)

  await publication.getByRole('button', { name: 'Publish' }).click()

  await expect(row).toContainText('Published')
  await expect(
    row.getByRole('button', { name: `Withdraw ${title}` }),
  ).toBeFocused()

  await page.goto(`/blog?topic=${topic}`)

  await expect(page.getByRole('heading', { name: title })).toBeVisible()

  await page.goto(`${PANEL_URL}/blog`)
  await row.getByRole('button', { name: `Withdraw ${title}` }).click()

  const withdrawal = page.getByRole('dialog', {
    name: `Take “${title}” off the site?`,
  })

  await withdrawal.getByRole('button', { name: 'Withdraw' }).click()

  await expect(row).toContainText('Draft')

  await page.goto(`/blog/${slug}`)

  await expect(
    page.getByRole('heading', { name: 'Page not found' }),
  ).toBeVisible()
})
