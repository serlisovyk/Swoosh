import { AxeBuilder } from '@axe-core/playwright'
import { expect, type Page } from '@playwright/test'

const ORANGE_BUTTONS_SELECTOR = ':is(a, button)[class*="_orange"]'
const OUTLINED_BADGES_SELECTOR = '[class*="Outline"]'
const ICON_COUNTERS_SELECTOR = '[class*="_counter"]'
const TITLE_RULE = 'document-title'

export async function expectNoViolations(page: Page) {
  await expect.soft(page).toHaveTitle(/\S/)

  const { violations } = await new AxeBuilder({ page })
    .exclude(ORANGE_BUTTONS_SELECTOR)
    .exclude(OUTLINED_BADGES_SELECTOR)
    .exclude(ICON_COUNTERS_SELECTOR)
    .disableRules(TITLE_RULE)
    .analyze()

  const found = violations.flatMap(({ id, impact, nodes }) =>
    nodes.map(({ target }) => `${impact} ${id}: ${target.join(' ')}`),
  )

  expect.soft(found, `axe on ${page.url()}`).toEqual([])
}
