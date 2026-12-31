import { describe, expect, test } from '@jest/globals'
import type { CreateTextEdit } from '../../types'
import {
  toBoldEdit,
  toHeadingEdit,
  toLinkEdit,
  toListEdit,
} from './text-edits.utils'

function apply(createEdit: CreateTextEdit, marked: string) {
  const start = marked.indexOf('|')
  const end = marked.lastIndexOf('|') - (marked.split('|').length > 2 ? 1 : 0)
  const text = marked.replaceAll('|', '')

  const edit = createEdit({ text, start, end })
  const result = text.slice(0, edit.start) + edit.insert + text.slice(edit.end)

  return [
    result.slice(0, edit.selectionStart),
    result.slice(edit.selectionStart, edit.selectionEnd),
    result.slice(edit.selectionEnd),
  ].join('|')
}

describe('text edits', () => {
  test.each([
    [toHeadingEdit, '|', '## |Heading|'],
    [toHeadingEdit, '|Care|', '## |Care|'],
    [toHeadingEdit, 'Pairs. |Care| Laces', 'Pairs. \n\n## |Care|\n\n Laces'],
    [toBoldEdit, 'A | shoe', 'A **|bold text|** shoe'],
    [toBoldEdit, 'A |red |shoe', 'A **|red|** shoe'],
    [toLinkEdit, '|', '[|link text|](https://example.com)'],
    [toLinkEdit, 'See |the shop|', 'See [the shop](|https://example.com|)'],
    [toListEdit, 'Care|', 'Care\n\n- |List item|'],
    [toListEdit, 'a|a\nbb\nc|c\ndd', '|- aa\n- bb\n- cc|\ndd'],
    [toListEdit, '|aa\n|bb', '|- aa|\nbb'],
  ])('%p turns %j into %j', (createEdit, marked, expected) => {
    expect(apply(createEdit, marked)).toBe(expected)
  })
})
