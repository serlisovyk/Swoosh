import { expect, test } from '@playwright/test'

test('underlines the link of the cookie notice', async ({ page }) => {
  await page.goto('/')

  const link = page.getByRole('link', { name: 'Read our privacy policy' })

  await expect(link).toHaveCSS('text-decoration-line', 'underline')
})

test('gives the focus to the page that a link opens', async ({ page }) => {
  await page.goto('/catalog?search=runner')

  const link = page.getByRole('link', { name: 'Ember Runner' })

  await link.press('Enter')

  await expect(page.getByRole('heading', { level: 1 })).toHaveText(
    'Ember Runner',
  )
  await expect(page.getByRole('main')).toBeFocused()
})

test('leaves the focus on a link that stays on the screen', async ({
  page,
}) => {
  await page.goto('/')

  const link = page.getByRole('banner').getByRole('link', { name: 'Favorites' })

  await link.press('Enter')

  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Favorites')
  await expect(link).toBeFocused()
})
