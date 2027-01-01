import type { PageTexts } from '../../types'

export function toPageTexts({ title, description }: PageTexts): PageTexts {
  return { title: title.trim(), description: description.trim() }
}
