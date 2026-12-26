import { beforeEach, describe, expect, jest, test } from '@jest/globals'
import { render, screen, within } from '@testing-library/react'
import { ArticleTopic } from '@/shared/graphql/generated'
import { ARTICLE_TOPIC_COUNTS, TIPS_PREVIEW } from '@/tests/constants'
import { createSessionWrapper, mockNextImage } from '@/tests/utils'
import type { BlogSearchParams } from '../../types'

const getArticles = jest.fn<(input: unknown) => Promise<unknown>>()
const getArticleTopics = jest.fn<() => Promise<unknown>>()

jest.unstable_mockModule('../../api', () => ({
  getArticles,
  getArticleTopics,
}))

await mockNextImage()

const { BlogContent } = await import('./blog-content')

const wrapper = createSessionWrapper()

async function renderContent(searchParams: BlogSearchParams = {}) {
  render(await BlogContent({ searchParams: Promise.resolve(searchParams) }), {
    wrapper,
  })
}

function getTopics() {
  return within(screen.getByRole('navigation', { name: 'Topics' }))
}

beforeEach(() => {
  getArticles.mockResolvedValue({ total: 1, items: [TIPS_PREVIEW] })
  getArticleTopics.mockResolvedValue(ARTICLE_TOPIC_COUNTS)
})

describe('BlogContent', () => {
  test('lists the articles of the topic and the page of the address', async () => {
    getArticles.mockResolvedValue({ total: 25, items: [TIPS_PREVIEW] })

    await renderContent({ topic: 'tips', page: '2' })

    const next = screen.getByRole('link', { name: 'Next' })

    expect(getArticles).toHaveBeenLastCalledWith({
      topic: ArticleTopic.TIPS,
      page: 2,
      pageSize: 10,
    })
    expect(next.getAttribute('href')).toBe('/blog?topic=tips&page=3')
    expect(
      screen.getByRole('link', { name: 'Keeping white soles white' }),
    ).toBeTruthy()
  })

  test('counts the topics and marks the chosen one', async () => {
    await renderContent({ topic: 'tips' })

    const all = getTopics().getByRole('link', { name: 'All articles 18' })
    const tips = getTopics().getByRole('link', { name: 'Tips 6' })

    expect(all.getAttribute('aria-current')).toBeNull()
    expect(tips.getAttribute('aria-current')).toBe('true')
  })

  test('says that a topic has no article yet', async () => {
    getArticles.mockResolvedValue({ total: 0, items: [] })

    await renderContent({ topic: 'reviews' })

    expect(screen.getByText('No articles in this topic yet.')).toBeTruthy()
    expect(getTopics().getByRole('link', { name: 'Reviews 0' })).toBeTruthy()
  })

  test('says that there is no article at all', async () => {
    getArticles.mockResolvedValue({ total: 0, items: [] })

    await renderContent()

    expect(screen.getByText('No articles here yet.')).toBeTruthy()
  })

  test('leads back from a page past the last one', async () => {
    getArticles.mockResolvedValue({ total: 6, items: [] })

    await renderContent({ topic: 'tips', page: '9' })

    const link = screen.getByRole('link', { name: 'Go to the first page' })

    expect(link.getAttribute('href')).toBe('/blog?topic=tips')
  })

  test('tells that the articles cannot be read', async () => {
    getArticles.mockResolvedValue(undefined)

    await renderContent()

    expect(screen.getByRole('alert').textContent).toBe(
      'The articles could not be loaded.',
    )
  })

  test('shows the list without topics that cannot be read', async () => {
    getArticleTopics.mockResolvedValue(undefined)

    await renderContent()

    expect(screen.queryByRole('navigation', { name: 'Topics' })).toBeNull()
    expect(
      screen.getByRole('link', { name: 'Keeping white soles white' }),
    ).toBeTruthy()
  })

  test('has the form of the newsletter', async () => {
    await renderContent()

    expect(screen.getByRole('button', { name: 'Subscribe' })).toBeTruthy()
  })
})
