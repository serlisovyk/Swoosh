import type { SitePage } from '@/shared/graphql/generated'
import { DESCRIPTION_ADVICE_LENGTH, TITLE_ADVICE_LENGTH } from '../../constants'
import { toShownTexts } from '../shown-texts'
import { toShownTitle } from '../shown-title'

function toLengthLine(length: number, counted: string, adviceLength: number) {
  const warning = length > adviceLength ? ' The end may be cut.' : ''

  return `${length} characters${counted}. Google shows about ${adviceLength}.${warning}`
}

export function toTitleLengthLine(page: SitePage, title = ''): string {
  const texts = toShownTexts(page, { title })
  const { length } = toShownTitle(page, texts.title)

  return toLengthLine(length, ' with the name of the shop', TITLE_ADVICE_LENGTH)
}

export function toDescriptionLengthLine(
  page: SitePage,
  description = '',
): string {
  const texts = toShownTexts(page, { description })
  const { length } = texts.description

  return toLengthLine(length, '', DESCRIPTION_ADVICE_LENGTH)
}
