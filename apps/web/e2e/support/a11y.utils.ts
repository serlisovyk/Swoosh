import { AxeBuilder } from '@axe-core/playwright'
import { expect, type Page } from '@playwright/test'

export async function expectNoViolations(page: Page) {
  const { violations } = await new AxeBuilder({ page }).analyze()

  const found = violations.flatMap(({ id, impact, nodes }) =>
    nodes.map(({ target }) => `${impact} ${id}: ${target.join(' ')}`),
  )

  expect.soft(found, `axe on ${page.url()}`).toEqual([])
}
