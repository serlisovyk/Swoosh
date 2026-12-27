import { randomInt } from 'node:crypto'
import { expect, type BrowserContext, type Page } from '@playwright/test'

export async function openCartWithPair(page: Page, slug: string, size: string) {
  await page.goto(`/products/${slug}`)
  await page.getByRole('radio', { name: size, exact: true }).check()
  await page.getByRole('button', { name: 'Add to cart' }).click()

  await page.getByRole('link', { name: 'Cart, 1 pair' }).click()

  await expect(page.getByRole('heading', { level: 1 })).toHaveText(
    'Shopping cart',
  )
}

export async function fillContacts(page: Page, email: string) {
  const form = page.getByRole('form', { name: 'Order' })

  await form.getByRole('textbox', { name: 'First name' }).fill('John')
  await form.getByRole('textbox', { name: 'Last name' }).fill('Doe')
  await form.getByRole('textbox', { name: 'Email' }).fill(email)
  await form.getByRole('textbox', { name: 'Phone' }).fill('15550100123')
}

export async function waitForCaptcha(page: Page) {
  await expect(async () => {
    const token = await page.evaluate('window.turnstile?.getResponse()')

    expect(token).toBeTruthy()
  }).toPass()
}

export async function placeOrder(page: Page) {
  await page
    .getByRole('checkbox', { name: /^I agree to the processing/ })
    .check()
  await waitForCaptcha(page)

  await page.getByRole('button', { name: 'Place order' }).click()
}

export async function comeFromOwnAddress(context: BrowserContext) {
  const address = `10.${randomInt(256)}.${randomInt(256)}.${randomInt(256)}`

  await context.setExtraHTTPHeaders({ 'x-forwarded-for': address })
}
