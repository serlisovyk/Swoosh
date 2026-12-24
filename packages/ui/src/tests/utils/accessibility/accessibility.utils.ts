import { JSDOM_RULES } from '@ui/tests/constants'
import axe from 'axe-core'

export async function findViolations(container: Element): Promise<string[]> {
  const { violations } = await axe.run(container, { rules: JSDOM_RULES })

  return violations.map(({ id, help }) => `${id}: ${help}`)
}
