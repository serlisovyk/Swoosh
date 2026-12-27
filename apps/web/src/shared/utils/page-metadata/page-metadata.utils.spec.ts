import { describe, expect, test } from '@jest/globals'
import { createPageMetadata } from './page-metadata.utils'

const PAGE = {
  title: 'Contacts',
  description: 'How to reach the shop.',
  path: '/contacts',
}

describe('createPageMetadata', () => {
  test('names one address and the picture of the shop for links', () => {
    const metadata = createPageMetadata(PAGE)

    expect(metadata).toEqual({
      title: 'Contacts',
      description: 'How to reach the shop.',
      alternates: { canonical: '/contacts' },
      openGraph: {
        siteName: 'Swoosh Store',
        type: 'website',
        url: '/contacts',
        description: 'How to reach the shop.',
        images: [
          {
            url: '/about/sneakers-in-the-city.webp',
            alt: 'Silver running sneakers on the feet of a person in a city street',
            width: 1500,
            height: 510,
          },
        ],
      },
    })
  })

  test('takes the picture and the text for links of the page', () => {
    const image = { url: 'https://files.example.com/a.webp', alt: 'A runner' }

    const metadata = createPageMetadata({
      ...PAGE,
      image,
      linkDescription: '$79. A light pair.',
    })

    expect(metadata.description).toBe('How to reach the shop.')
    expect(metadata.openGraph).toMatchObject({
      description: '$79. A light pair.',
      images: [image],
    })
  })
})
