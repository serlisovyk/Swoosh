import { expect, test } from '@playwright/test'
import { expectNoViolations } from './support/a11y.utils'
import { openPanelSection, signInToPanel } from './support/panel.utils'
import { comeFromOwnAddress } from './support/purchase.utils'

const FIRST_PHOTO = 'public/home/running.webp'
const SECOND_PHOTO = 'public/home/high-tops.webp'
const PROCESSING_TIMEOUT_MS = 30_000

test.beforeEach(({ context }) => comeFromOwnAddress(context))

test('adds photos to a product and puts the chosen one first on the site', async ({
  page,
}, { project, retry }) => {
  const name = `Panel Photos ${project.name} ${retry}`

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
  await page.getByRole('textbox', { name: 'Sizes of color 1' }).fill('40')
  await page.getByRole('button', { name: 'Create draft' }).click()

  const photos = page.getByRole('region', { name: 'Photos' })

  await photos
    .getByLabel('Photo files')
    .setInputFiles([FIRST_PHOTO, SECOND_PHOTO])

  await expect(photos.getByText('Save to add it to the product')).toHaveCount(2)

  await photos
    .getByRole('textbox', { name: 'Description of photo 1' })
    .fill('The first photo')
  await photos
    .getByRole('textbox', { name: 'Description of photo 2' })
    .fill('The second photo')

  const makeMain = photos.getByRole('button', { name: 'Make main, photo 2' })

  await makeMain.press('Enter')

  await expect(
    photos.getByRole('button', { name: 'Move photo 1 down' }),
  ).toBeFocused()
  await expect(
    photos.getByRole('textbox', { name: 'Description of photo 1' }),
  ).toHaveValue('The second photo')

  await expectNoViolations(page)

  const overflow = await page.evaluate(
    () => document.documentElement.scrollWidth - window.innerWidth,
  )

  expect(overflow).toBeLessThanOrEqual(0)

  const state = page.getByRole('region', { name: 'State' })

  await state.getByRole('button', { name: 'Publish' }).click()

  await expect(state).toContainText('On sale')
  await expect(photos.getByText('Processing')).toHaveCount(0, {
    timeout: PROCESSING_TIMEOUT_MS,
  })

  const address = page.url()
  const link = state.getByRole('link', { name: 'Open on the site' })
  const siteAddress = await link.getAttribute('href')

  await page.goto(siteAddress ?? '')

  const smallPhotos = page.getByRole('list', { name: 'Photos' })

  await expect(smallPhotos.getByRole('img')).toHaveCount(2)
  await expect(smallPhotos.getByRole('img').first()).toHaveAccessibleName(
    'The second photo',
  )
  await expect(smallPhotos.getByRole('button').first()).toHaveAttribute(
    'aria-pressed',
    'true',
  )

  await page.goto(address)
  await state.getByRole('button', { name: 'Take off sale' }).click()

  await expect(state).toContainText('Withdrawn')
})
