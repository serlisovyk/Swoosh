import type { Page } from '@playwright/test'

export async function openSearch(page: Page, isMobile: boolean) {
  const opener = isMobile ? 'Catalog' : 'Open search'

  await page.getByRole('button', { name: opener, exact: true }).click()

  return page.getByRole('searchbox', { name: 'Search the catalog' })
}

export async function chooseColorFilter(
  page: Page,
  isMobile: boolean,
  color: string,
) {
  const checkbox = page.getByRole('checkbox', { name: color })

  if (!isMobile) {
    await page.getByRole('button', { name: /^Color/ }).click()
    await checkbox.check()

    return
  }

  await page.getByRole('button', { name: 'Show filters' }).click()
  await page.getByText(/^Color:/).click()
  await checkbox.check()
  await page.getByRole('button', { name: 'Show 1 product' }).click()
}
