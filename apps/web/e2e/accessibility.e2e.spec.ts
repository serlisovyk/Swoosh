import { expect, test } from '@playwright/test'

test('underlines the link of the cookie notice', async ({ page }) => {
  await page.goto('/')

  const link = page.getByRole('link', { name: 'Read our privacy policy' })

  await expect(link).toHaveCSS('text-decoration-line', 'underline')
})
