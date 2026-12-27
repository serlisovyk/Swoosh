import { expect, test } from '@playwright/test'
import { expectNoViolations } from './support/a11y.utils'
import { chooseColorFilter, openSearch } from './support/shop.utils'

test('leads from the home page to a pair of a chosen size', async ({
  page,
  isMobile,
}) => {
  await page.goto('/')

  for (const name of ['New arrivals', 'Best sellers', 'On sale']) {
    await expect(page.getByRole('list', { name })).toBeVisible()
  }

  for (const color of ['Pink', 'Black', 'Blue']) {
    const picture = page.locator(`img[data-color="${color.toLowerCase()}"]`)

    await page.getByRole('radio', { name: color, exact: true }).check()

    await expect(picture).toHaveCSS('opacity', '1')

    await expectNoViolations(page)
  }

  const search = await openSearch(page, isMobile)
  await search.fill('runner')
  await search.press('Enter')

  await expect(page.getByRole('heading', { level: 1 })).toHaveText(
    'Search results for “runner”',
  )

  const chosenProduct = page.getByRole('link', { name: 'Ember Runner' })
  const otherProduct = page.getByRole('link', { name: 'Meadow Runner' })

  await expect(otherProduct).toBeVisible()

  await chooseColorFilter(page, isMobile, 'Black')

  await expect(otherProduct).toBeHidden()
  await expect(chosenProduct).toBeVisible()

  await expectNoViolations(page)

  await chosenProduct.click()

  await expect(page.getByRole('heading', { level: 1 })).toHaveText(
    'Ember Runner',
  )

  await expectNoViolations(page)

  const addToCart = page.getByRole('button', { name: 'Add to cart' })
  const sizeMissing = page.getByText('Choose a size')
  await addToCart.click()

  await expect(sizeMissing).toBeVisible()

  const size = page.getByRole('radio', { name: '42', exact: true })

  await size.check()

  await expect(size).toBeChecked()
  await expect(sizeMissing).toBeHidden()

  await addToCart.click()

  await expect(page.getByRole('link', { name: 'Cart, 1 pair' })).toBeVisible()
})
