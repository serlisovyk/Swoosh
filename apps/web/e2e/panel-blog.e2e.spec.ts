import { expect, test } from '@playwright/test'
import { expectNoViolations } from './support/a11y.utils'
import { openPanelSection, signInToPanel } from './support/panel.utils'
import { comeFromOwnAddress } from './support/purchase.utils'
import { PANEL_URL } from './support/panel.constants'

const FIRST_PHOTO = 'public/home/running.webp'
const SECOND_PHOTO = 'public/home/high-tops.webp'
const PROCESSING_TIMEOUT_MS = 30_000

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

test('writes an article with two photos and finds them on the site', async ({
  page,
}, { project, retry }) => {
  test.slow()

  const title = `Panel Writing ${project.name} ${retry}`
  const isPhone = project.name === 'phone'

  await signInToPanel(page)
  await openPanelSection(page, 'Blog', isPhone)
  await page.getByRole('link', { name: 'New article' }).click()

  await page.getByRole('textbox', { name: 'Title' }).fill(title)
  await page.getByRole('combobox', { name: 'Topic' }).click()
  await page.getByRole('option', { name: 'Tips' }).click()
  await page
    .getByRole('textbox', { name: 'Summary' })
    .fill('An article made by the browser tests.')

  const text = page.getByRole('textbox', { name: 'Text' })
  const preview = page.getByRole('region', { name: 'Preview' })

  await text.fill('Two photos of a pair.\n\n')
  await text.press('Control+End')
  await page.getByRole('button', { name: 'Heading' }).click()

  await expect(text).toHaveValue('Two photos of a pair.\n\n## Heading')

  await text.press('Control+z')

  await expect(text).toHaveValue('Two photos of a pair.\n\n')

  const addPhoto = async (path: string, description: string) => {
    await text.press('Control+End')
    await page.getByRole('button', { name: 'Photo', exact: true }).click()

    const dialog = page.getByRole('dialog', { name: 'Add a photo' })

    await dialog.getByLabel('File').setInputFiles(path)
    await dialog.getByRole('textbox', { name: 'Description' }).fill(description)
    await dialog.getByRole('button', { name: 'Add photo' }).click()

    await expect(dialog).toBeHidden()
  }

  await addPhoto(FIRST_PHOTO, 'The pair from the side')
  await text.press('Control+End')
  await text.press('Enter')
  await text.press('Enter')
  await addPhoto(SECOND_PHOTO, 'The pair [from above]')

  if (isPhone) await page.getByRole('button', { name: 'Preview' }).click()

  const pictures = preview.getByRole('img')

  await expect(pictures).toHaveCount(2)

  const firstPicture = await pictures.first().elementHandle()

  if (isPhone) await page.getByRole('button', { name: 'Write' }).click()

  await text.press('Control+End')
  await text.press('Enter')
  await text.press('Enter')
  await text.pressSequentially('The end.')

  if (isPhone) await page.getByRole('button', { name: 'Preview' }).click()

  await expect(preview).toContainText('The end.')

  expect(await firstPicture.evaluate((image) => image.isConnected)).toBe(true)

  await expectNoViolations(page)

  const overflow = await page.evaluate(
    () => document.documentElement.scrollWidth - window.innerWidth,
  )

  expect(overflow).toBeLessThanOrEqual(0)

  const state = page.getByRole('region', { name: 'State' })

  await state.getByRole('button', { name: 'Publish' }).click()

  await expect(state).toContainText('Published')
  await expect(page).toHaveURL(/\/blog\/[\da-f-]{36}$/)

  if (isPhone) await page.getByRole('button', { name: 'Preview' }).click()

  await expect(pictures).toHaveCount(2, { timeout: PROCESSING_TIMEOUT_MS })
  await expect(pictures.first()).toHaveAttribute('src', /^http/)
  await expect(pictures.last()).toHaveAttribute('src', /^http/)

  const link = state.getByRole('link', { name: 'View on the site' })
  const siteAddress = await link.getAttribute('href')

  await page.goto(siteAddress ?? '')

  await expect(page.getByRole('heading', { name: title })).toBeVisible()
  await expect(
    page.getByRole('img', { name: 'The pair from the side' }),
  ).toBeVisible()
  await expect(
    page.getByRole('img', { name: 'The pair [from above]' }),
  ).toBeVisible()
})
