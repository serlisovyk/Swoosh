import { describe, expect, jest, test } from '@jest/globals'
import { render } from '@testing-library/react'
import { MarkdownText } from '@swoosh/ui'
import {
  findTextImages,
  findTextPhotos,
  toImageMarkdown,
} from './text-photos.utils'

describe('findTextPhotos', () => {
  test('gives the photos of a text in their order', () => {
    const text = '# Care\n\n![From above](b) and ![From the side](a "Side")'

    expect(findTextPhotos(text)).toEqual([
      { fileId: 'b', alt: 'From above' },
      { fileId: 'a', alt: 'From the side' },
    ])
  })

  test('takes a photo named twice once, with its first description', () => {
    const text = '![First](a)\n\n![Second](a)'

    expect(findTextPhotos(text)).toEqual([{ fileId: 'a', alt: 'First' }])
    expect(findTextImages(text)).toHaveLength(2)
  })

  test.each([
    ['A [red] shoe'],
    ['A shoe \\ a boot'],
    ['A shoe]'],
    ['[A shoe'],
    ['A `code` shoe'],
    ['A <b> shoe &amp; more'],
  ])('brings the description %j there and back', (alt) => {
    const text = toImageMarkdown({ fileId: 'a', alt })
    const renderPicture = jest.fn<(address: string) => undefined>()

    render(
      <MarkdownText
        text={text}
        renderLink={() => null}
        renderPicture={renderPicture}
      />,
    )

    expect(findTextPhotos(text)).toEqual([{ fileId: 'a', alt }])
    expect(renderPicture).toHaveBeenCalledWith('a')
  })

  test('reads brackets written by hand', () => {
    expect(findTextPhotos('![A [red] shoe](a)')).toEqual([
      { fileId: 'a', alt: 'A [red] shoe' },
    ])
  })

  test('finds no photo in a link or an escaped mark', () => {
    expect(findTextPhotos('[A link](a) \\![Not a photo](b)')).toEqual([])
  })

  test('keeps an empty description', () => {
    expect(findTextPhotos('![ ](a)')).toEqual([{ fileId: 'a', alt: '' }])
  })
})
