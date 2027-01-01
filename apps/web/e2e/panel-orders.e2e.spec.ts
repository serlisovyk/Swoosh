import { expect, test } from '@playwright/test'
import { expectNoViolations } from './support/a11y.utils'
import { openPanelSection, signInToPanel } from './support/panel.utils'
import {
  openCartWithPair,
  comeFromOwnAddress,
  fillContacts,
  placeOrder,
} from './support/purchase.utils'

test.beforeEach(({ context }) => comeFromOwnAddress(context))

test('sends and completes in the panel an order placed on the storefront', async ({
  page,
  isMobile,
}) => {
  await openCartWithPair(page, 'meadow-runner', '39')
  await page.getByRole('link', { name: 'Checkout' }).click()

  await fillContacts(page, 'john.doe@example.com')
  await page.getByRole('radio', { name: 'In cash on receipt' }).check()
  await placeOrder(page)

  const placed = await page.getByText(/^#\d+$/).innerText()
  const number = placed.slice(1)

  await signInToPanel(page)
  await openPanelSection(page, 'Orders', isMobile)

  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Orders')

  await expectNoViolations(page)

  await page.getByRole('link', { name: number, exact: true }).click()

  await expect(page.getByRole('heading', { level: 1 })).toHaveText(
    `Order ${number}`,
  )

  await expectNoViolations(page)

  await page.getByRole('button', { name: 'Ready for pickup' }).click()

  const sending = page.getByRole('dialog', {
    name: `Mark order ${number} as ready for pickup?`,
  })

  await expect(sending).toContainText('The buyer gets a letter')

  await sending.getByRole('button', { name: 'Mark as ready' }).click()

  await expect(sending).toBeHidden()
  await expect(
    page.getByText(/^Ready for pickup .+ by John Doe$/),
  ).toBeVisible()
  await expect(
    page.getByRole('button', { name: 'Ready for pickup' }),
  ).toBeHidden()

  await page.getByRole('link', { name: 'Back to orders' }).click()
  await page.getByRole('link', { name: /^Sent \d+$/ }).click()

  await expect(page).toHaveURL(/status=sent/)
  await expect(page.getByRole('table', { name: 'Orders' })).not.toHaveAttribute(
    'aria-busy',
    'true',
  )

  await expect(
    page.getByRole('row', { name: new RegExp(number) }),
  ).toContainText('Ready for pickup')

  await expectNoViolations(page)

  await page.getByRole('link', { name: number, exact: true }).click()
  await page.getByRole('button', { name: 'Complete', exact: true }).click()

  const dialog = page.getByRole('dialog', { name: `Complete order ${number}?` })

  await expect(dialog).toContainText('This can not be undone.')

  await expectNoViolations(page)

  await page.emulateMedia({ media: 'print' })

  await expect(dialog).toBeHidden()

  await page.emulateMedia({ media: 'screen' })

  await dialog.getByRole('button', { name: 'Complete order' }).click()

  await expect(dialog).toBeHidden()
  await expect(page.getByText(/^Completed .+ by John Doe$/)).toBeVisible()
  await expect(
    page.getByRole('button', { name: 'Complete', exact: true }),
  ).toBeHidden()

  await page
    .getByRole('textbox', { name: 'Note of the staff' })
    .fill('Call before the pickup.')
  await page.getByRole('button', { name: 'Save' }).click()

  const toasts = page.getByRole('region', { name: 'Notifications' })

  await expect(toasts).toContainText('The note is saved')
  await expect(page).toHaveTitle(`Order ${number} | Swoosh Store`)

  await page.emulateMedia({ media: 'print' })

  expect(await toasts.isHidden()).toBe(true)

  const sheet = page.getByRole('main')

  await expect(sheet.getByRole('img', { name: 'Swoosh Store' })).toBeVisible()
  await expect(sheet.getByRole('region', { name: 'Customer' })).toContainText(
    'john.doe@example.com',
  )
  await expect(sheet.getByRole('region', { name: 'Pickup' })).toBeVisible()
  await expect(sheet.getByRole('table', { name: 'Pairs' })).toBeVisible()
  await expect(sheet.getByRole('columnheader', { name: 'Sum' })).toBeVisible()
  await expect(sheet.getByRole('term').last()).toHaveText('Total')

  await expect(page.getByLabel('Note of the staff')).toBeHidden()
  await expect(page.getByText('Buyers do not see it')).toBeHidden()
  await expect(page.getByText('History')).toBeHidden()
  await expect(page.getByText(/by John Doe/)).toBeHidden()
  await expect(page.getByRole('navigation')).toBeHidden()
  await expect(page.getByRole('button')).toHaveCount(0)
  await expect(page.getByRole('link', { name: 'Back to orders' })).toBeHidden()

  await page.emulateMedia({ media: 'screen' })

  if (isMobile) {
    await page.getByRole('button', { name: 'Open menu' }).click()

    const menu = page.getByRole('dialog', { name: 'Menu' })

    await expect(menu).toBeVisible()

    await page.emulateMedia({ media: 'print' })

    await expect(menu).toBeHidden()

    await page.emulateMedia({ media: 'screen' })
    await page.keyboard.press('Escape')
  }

  await page.getByRole('link', { name: 'Back to orders' }).click()
  await page.getByRole('link', { name: /^All \d+$/ }).click()

  await expect(
    page.getByRole('row', { name: new RegExp(number) }),
  ).toContainText('Completed')
})
