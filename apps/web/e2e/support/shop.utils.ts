import { expect, type Page } from '@playwright/test'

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
  const group = page.getByRole('group', { name: 'Color' })
  const checkbox = group.getByRole('checkbox', { name: color })
  const option = group.getByText(color, { exact: true })

  if (!isMobile) {
    await page.getByRole('button', { name: /^Color/ }).click()
    await option.click()
    await expect(checkbox).toBeChecked()

    return
  }

  await page.getByRole('button', { name: 'Show filters' }).click()
  await page.getByText(/^Color:/).click()
  await option.click()
  await expect(checkbox).toBeChecked()
  await page.getByRole('button', { name: 'Show 1 product' }).click()
}
