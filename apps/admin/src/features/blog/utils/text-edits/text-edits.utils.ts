import {
  BLOCK_GAP,
  BOLD_MARK,
  BOLD_SAMPLE,
  EDGE_SPACES_PATTERN,
  HEADING_MARK,
  HEADING_SAMPLE,
  LINE_BREAKS_PATTERN,
  LINK_ADDRESS_SAMPLE,
  LINK_SAMPLE,
  LIST_MARK,
  LIST_SAMPLE,
} from '../../constants'
import type { TextEdit, TextSelection } from '../../types'

function toBlockEdit(
  { text, start, end }: TextSelection,
  mark: string,
  content: string,
): TextEdit {
  const startsLine = start === 0 || text[start - 1] === '\n'
  const endsLine = end === text.length || text[end] === '\n'

  const before = startsLine ? '' : BLOCK_GAP
  const after = endsLine ? '' : BLOCK_GAP

  const selectionStart = start + before.length + mark.length

  return {
    start,
    end,
    insert: `${before}${mark}${content}${after}`,
    selectionStart,
    selectionEnd: selectionStart + content.length,
  }
}

export function toHeadingEdit(selection: TextSelection): TextEdit {
  const { text, start, end } = selection

  const chosen = text.slice(start, end).trim()
  const content = chosen.replace(LINE_BREAKS_PATTERN, ' ') || HEADING_SAMPLE

  return toBlockEdit(selection, HEADING_MARK, content)
}

export function toBoldEdit({ text, start, end }: TextSelection): TextEdit {
  const [, leading = '', chosen = '', trailing = ''] =
    EDGE_SPACES_PATTERN.exec(text.slice(start, end)) ?? []

  const content = chosen || BOLD_SAMPLE

  const selectionStart = start + leading.length + BOLD_MARK.length

  return {
    start,
    end,
    insert: `${leading}${BOLD_MARK}${content}${BOLD_MARK}${trailing}`,
    selectionStart,
    selectionEnd: selectionStart + content.length,
  }
}

export function toLinkEdit({ text, start, end }: TextSelection): TextEdit {
  const chosen = text.slice(start, end)

  const content = chosen || LINK_SAMPLE
  const insert = `[${content}](${LINK_ADDRESS_SAMPLE})`

  const addressStart = start + content.length + '[]('.length
  const selectionStart = chosen ? addressStart : start + 1
  const selected = chosen ? LINK_ADDRESS_SAMPLE : content

  return {
    start,
    end,
    insert,
    selectionStart,
    selectionEnd: selectionStart + selected.length,
  }
}

export function toListEdit(selection: TextSelection): TextEdit {
  const { text, start, end } = selection

  if (start === end) return toBlockEdit(selection, LIST_MARK, LIST_SAMPLE)

  const lineStart = text.lastIndexOf('\n', start - 1) + 1
  const lineBreak = text.indexOf('\n', end - 1)
  const lineEnd = lineBreak === -1 ? text.length : lineBreak

  const lines = text.slice(lineStart, lineEnd).split('\n')
  const insert = lines.map((line) => `${LIST_MARK}${line}`).join('\n')

  return {
    start: lineStart,
    end: lineEnd,
    insert,
    selectionStart: lineStart,
    selectionEnd: lineStart + insert.length,
  }
}
