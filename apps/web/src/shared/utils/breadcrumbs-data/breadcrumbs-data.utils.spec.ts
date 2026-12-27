import { describe, expect, test } from '@jest/globals'
import { toBreadcrumbsData } from './breadcrumbs-data.utils'

describe('toBreadcrumbsData', () => {
  test('numbers the way to the page, the page itself last', () => {
    const links = [{ label: 'Swoosh Store', href: '/' }]

    const data = toBreadcrumbsData(links, 'Blog')

    expect(data).toEqual({
      '@context': 'https://schema.org',
      '@type': 'BreadcrumbList',
      itemListElement: [
        {
          '@type': 'ListItem',
          position: 1,
          name: 'Swoosh Store',
          item: 'http://localhost:3100/',
        },
        { '@type': 'ListItem', position: 2, name: 'Blog' },
      ],
    })
  })
})
