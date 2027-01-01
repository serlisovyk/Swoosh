import type { PageTexts } from '../../types'

export function isChanged({ title, description }: PageTexts): boolean {
  return Boolean(title || description)
}
