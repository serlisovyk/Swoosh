import { expect, test, type Page } from '@playwright/test'
import { expectNoViolations } from './support/a11y.utils'
import { signInToPanel } from './support/panel.utils'
import { comeFromOwnAddress } from './support/purchase.utils'

const BELL_NAME = /^Notifications(, \d+ unread)?$/

test.beforeEach(({ context }) => comeFromOwnAddress(context))

async function sendRequest(page: Page) {
  await page.goto('/custom-order')
  await page.getByRole('textbox', { name: 'Your name' }).fill('John Doe')
  await page.getByRole('textbox', { name: 'Phone number' }).fill('15550100123')
  await page
    .getByRole('textbox', { name: 'Email' })
    .first()
    .fill('bell@example.com')
  await page.getByRole('textbox', { name: 'Message' }).fill('A pair in size 47')
  await page.getByRole('button', { name: 'Send', exact: true }).click()

  await expect(page.getByRole('textbox', { name: 'Your name' })).toBeHidden()
}

test('tells the panel of a new request and opens it from the bell', async ({
  context,
  page,
}) => {
  const storefront = await context.newPage()

  await sendRequest(storefront)
  await page.clock.install()
  await signInToPanel(page)

  const bell = page.getByRole('button', { name: BELL_NAME })
  const dialog = page.getByRole('dialog', { name: 'Notifications' })

  await bell.click()
  await dialog.getByRole('button', { name: 'Mark all as read' }).click()

  await expect(dialog.getByText('Unread')).toHaveCount(0)

  await page.keyboard.press('Escape')

  await expect(bell).toHaveAccessibleName('Notifications')

  await sendRequest(storefront)
  await storefront.close()

  await page.clock.fastForward('01:00')

  await expect(bell).toHaveAccessibleName('Notifications, 1 unread')

  await bell.click()

  const event = dialog.getByRole('link').first()

  await expect(event).toContainText('New custom order request')

  await expectNoViolations(page)

  await event.click()

  await expect(dialog).toBeHidden()
  await expect(page).toHaveURL(/\/leads\/custom-orders\/[\w-]+$/)
  await expect(page.getByText('A pair in size 47')).toBeVisible()
  await expect(bell).toHaveAccessibleName('Notifications')
})

test('opens the notifications by the keyboard and gives the focus back', async ({
  page,
}) => {
  await signInToPanel(page)

  const bell = page.getByRole('button', { name: BELL_NAME })
  const dialog = page.getByRole('dialog', { name: 'Notifications' })

  await bell.focus()
  await page.keyboard.press('Enter')

  await expect(dialog).toBeVisible()

  await page.keyboard.press('Escape')

  await expect(dialog).toBeHidden()
  await expect(bell).toBeFocused()
  await expect(bell).toHaveAttribute('aria-expanded', 'false')

  await page.keyboard.press('Enter')

  await expect(dialog).toBeVisible()

  await page.mouse.click(5, 5)

  await expect(dialog).toBeHidden()
  await expect(bell).toBeFocused()
})
