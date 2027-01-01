import { expect, test } from '@playwright/test'

test('shows the phone, the email and the shops of the API in the footer', async ({
  page,
}) => {
  await page.goto('/')

  const footer = page.getByRole('contentinfo')
  const phone = footer.getByRole('link', { name: '555-0147' })
  const email = footer.getByRole('link', { name: 'hello@example.com' })

  await expect(phone).toHaveAttribute('href', 'tel:5550147')
  await expect(email).toHaveAttribute('href', 'mailto:hello@example.com')
  await expect(footer.getByText('12 Central Street')).toBeVisible()
  await expect(footer.getByText('45 Garden Street')).toBeVisible()
})
