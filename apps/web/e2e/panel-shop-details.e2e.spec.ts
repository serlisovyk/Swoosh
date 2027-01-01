import { expect, test, type APIRequestContext } from '@playwright/test'
import { expectNoViolations } from './support/a11y.utils'
import { openPanelSection, signInToPanel } from './support/panel.utils'
import { comeFromOwnAddress } from './support/purchase.utils'
import { API_URL } from './support/api.constants'

const QUERY = '{ delivery { courierPrice shops { name } } }'
const CENTRAL = 'Swoosh Central'
const GARDEN = 'Swoosh Garden'
const NARROW_SCREEN = { width: 375, height: 812 }

test.beforeEach(({ context }) => comeFromOwnAddress(context))

async function readDelivery(request: APIRequestContext): Promise<unknown> {
  const response = await request.post(`${API_URL}/graphql`, {
    data: { query: QUERY },
  })

  return response.json()
}

test('changes the price of the courier and closes a shop', async ({
  page,
  request,
}, { project }) => {
  const isPhone = project.name === 'phone'

  if (isPhone) await page.setViewportSize(NARROW_SCREEN)

  await signInToPanel(page)
  await openPanelSection(page, 'Shop details', isPhone)

  const delivery = page.getByRole('region', { name: 'Delivery' })
  const price = delivery.getByRole('textbox', { name: 'Courier price, $' })
  const savePrices = delivery.getByRole('button', { name: 'Save prices' })
  const shops = page.getByRole('table', { name: 'Pickup shops' })

  await expect(shops.getByText(GARDEN)).toBeVisible()

  await expectNoViolations(page)

  await price.fill('12.50')

  await expect(delivery).toContainText('The courier costs $12.50')

  await savePrices.click()

  await expect(page.getByText('Delivery prices saved').first()).toBeVisible()
  expect(await readDelivery(request)).toMatchObject({
    data: { delivery: { courierPrice: 1250 } },
  })

  await page.getByRole('button', { name: `Close ${GARDEN}` }).click()

  const question = page.getByRole('dialog', { name: `Close ${GARDEN}?` })

  await expectNoViolations(page)

  await question.getByRole('button', { name: 'Close shop' }).click()

  const openAgain = page.getByRole('button', { name: `Open again ${GARDEN}` })

  await expect(openAgain).toBeFocused()
  await expect(
    page.getByRole('button', { name: `Close ${CENTRAL}` }),
  ).toBeDisabled()
  expect(await readDelivery(request)).toMatchObject({
    data: { delivery: { shops: [{ name: CENTRAL }] } },
  })

  await expectNoViolations(page)

  await expect(page.locator('body')).toHaveJSProperty(
    'scrollWidth',
    page.viewportSize()?.width,
  )

  await openAgain.click()

  await expect(
    page.getByRole('button', { name: `Close ${GARDEN}` }),
  ).toBeFocused()

  await price.fill('10')
  await savePrices.click()

  await expect(price).toHaveValue('10')
  await expect
    .poll(() => readDelivery(request))
    .toEqual({
      data: {
        delivery: {
          courierPrice: 1000,
          shops: [{ name: CENTRAL }, { name: GARDEN }],
        },
      },
    })
})
