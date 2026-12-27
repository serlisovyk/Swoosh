import { expect, test } from '@playwright/test'

test('keeps the footer away while the sign-in form is read', async ({
  page,
}) => {
  await page.route('**/graphql', () => {})

  await page.goto('/sign-in')

  await expect(page.getByLabel('Loading the form')).toBeVisible()
  await expect(page.getByRole('contentinfo')).not.toBeInViewport()
})

test.describe('a narrow screen', () => {
  test.use({
    viewport: { width: 390, height: 844 },
    deviceScaleFactor: 2,
    isMobile: false,
  })

  test('takes the small copy of a photo of a card', async ({ page }) => {
    await page.goto('/catalog?search=runner')

    const photo = page.getByRole('article').first().getByRole('img')

    await expect
      .poll(() => photo.evaluate((image: HTMLImageElement) => image.currentSrc))
      .toContain('-360.webp')
  })
})
