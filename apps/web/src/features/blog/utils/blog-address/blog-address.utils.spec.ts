import { describe, expect, test } from '@jest/globals'
import { ArticleTopic } from '@/shared/graphql/generated'
import {
  getBlogHref,
  readBlogAddress,
  toArticlesInput,
} from './blog-address.utils'

describe('readBlogAddress', () => {
  test('reads the topic and the page', () => {
    const address = readBlogAddress({ topic: 'tips', page: '2' })

    expect(address).toEqual({ topic: ArticleTopic.TIPS, page: 2 })
  })

  test('opens the first page of every article without them', () => {
    const address = readBlogAddress({})

    expect(address).toEqual({ topic: undefined, page: 1 })
  })

  test.each([
    { topic: 'sandals', page: 'two' },
    { topic: 'TIPS', page: '0' },
    { topic: ['tips', 'news'], page: ['2', '3'] },
  ])('drops the wrong values of %j', (searchParams) => {
    const address = readBlogAddress(searchParams)

    expect(address).toEqual({ topic: undefined, page: 1 })
  })
})

describe('getBlogHref', () => {
  test.each([
    [{ page: 1 }, '/blog'],
    [{ page: 3 }, '/blog?page=3'],
    [{ topic: ArticleTopic.NEWS, page: 1 }, '/blog?topic=news'],
    [{ topic: ArticleTopic.REVIEWS, page: 2 }, '/blog?topic=reviews&page=2'],
  ])('writes %j as %s', (address, href) => {
    expect(getBlogHref(address)).toBe(href)
  })
})

describe('toArticlesInput', () => {
  test('asks for ten articles of the page and the topic', () => {
    const input = toArticlesInput({ topic: ArticleTopic.TIPS, page: 2 })

    expect(input).toEqual({
      topic: ArticleTopic.TIPS,
      page: 2,
      pageSize: 10,
    })
  })
})
