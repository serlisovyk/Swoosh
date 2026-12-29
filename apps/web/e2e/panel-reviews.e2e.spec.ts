import { expect, test } from '@playwright/test'
import { expectNoViolations } from './support/a11y.utils'
import { openPanelSection, signInToPanel } from './support/panel.utils'
import { comeFromOwnAddress } from './support/purchase.utils'

test.beforeEach(({ context }) => comeFromOwnAddress(context))

test('publishes in the panel a review that waits for a check', async ({
  page,
  isMobile,
}) => {
  await signInToPanel(page)
  await openPanelSection(page, 'Reviews', isMobile)

  const card = page.getByRole('article').first()

  await expect(card).toBeVisible()

  const product = await card.getByRole('heading').innerText()
  const thumbnail = card.getByRole('button', { name: /^Photo 1 / })

  await expectNoViolations(page)

  await thumbnail.click()

  const photo = page.getByRole('dialog', { name: 'Review photo' })

  await expect(photo.getByRole('img')).toBeVisible()

  await expectNoViolations(page)

  await page.keyboard.press('Escape')

  await expect(thumbnail).toBeFocused()

  await card.getByRole('button', { name: 'Publish' }).click()

  const published = page.getByRole('article', { name: product })

  await expect(published).toBeHidden()

  await page.getByRole('link', { name: 'Published', exact: true }).click()

  await expect(published).toBeVisible()
  await expect(published.getByRole('button', { name: 'Reject' })).toBeVisible()

  await expectNoViolations(page)
})
