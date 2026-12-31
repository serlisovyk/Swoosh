import type { Page } from '@playwright/test'
import { waitForCaptcha } from './purchase.utils'
import { PANEL_URL } from './panel.constants'

export async function signInToPanel(
  page: Page,
  email = 'test-admin@example.com',
) {
  await page.goto(`${PANEL_URL}/sign-in`)
  await page.getByRole('textbox', { name: 'Email' }).fill(email)
  await page
    .getByRole('textbox', { name: 'Password' })
    .fill('a-password-of-the-browser-tests')
  await waitForCaptcha(page)

  await page.getByRole('button', { name: 'Sign in' }).click()
}

export async function openPanelSection(
  page: Page,
  name: string,
  isMobile: boolean,
) {
  if (isMobile) await page.getByRole('button', { name: 'Open menu' }).click()

  await page.getByRole('link', { name, exact: true }).click()
}
