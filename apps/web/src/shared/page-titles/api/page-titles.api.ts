import { cacheLife } from 'next/cache'
import { SITE_PAGE_TEXTS, type SitePage } from '@swoosh/shared'
import { query } from '@/shared/apollo/server'
import { PageTitlesDocument } from '@/shared/graphql/generated'
import { NO_OWN_TEXTS } from '../constants'

async function readPageTitles() {
  'use cache'

  cacheLife('minutes')

  try {
    const { data } = await query({ query: PageTitlesDocument })

    return data?.pageTitles
  } catch (error) {
    console.error('Failed to read page titles', error)

    return
  }
}

export async function getPageTexts(page: SitePage) {
  const pageTitles = await readPageTitles()

  const pageTitle = pageTitles?.find((texts) => texts.page === page)
  const ownTexts = pageTitle ?? NO_OWN_TEXTS
  const codeTexts = SITE_PAGE_TEXTS[page]

  return {
    title: ownTexts.title || codeTexts.title,
    description: ownTexts.description || codeTexts.description,
  }
}
