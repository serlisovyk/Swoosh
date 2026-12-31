export const HEADING_SAMPLE = 'Heading'

export const BOLD_SAMPLE = 'bold text'

export const LINK_SAMPLE = 'link text'

export const LINK_ADDRESS_SAMPLE = 'https://example.com'

export const LIST_SAMPLE = 'List item'

export const HEADING_MARK = '## '

export const BOLD_MARK = '**'

export const LIST_MARK = '- '

export const BLOCK_GAP = '\n\n'

export const EDGE_SPACES_PATTERN = /^(\s*)([\s\S]*?)(\s*)$/

export const LINE_BREAKS_PATTERN = /\s*\n\s*/g

export const IMAGE_PATTERN =
  /(?<!\\)!\[((?:\\[\s\S]|[^\\[\]]|\[(?:\\[\s\S]|[^\\[\]])*\])*)\]\(\s*([^\s()<>]+)(?:\s+(?:"[^"]*"|'[^']*'))?\s*\)/g

export const ESCAPED_CHARACTER_PATTERN = /\\([!-/:-@[-`{-~])/g

export const BREAKING_CHARACTER_PATTERN = /[\\[\]`<&]/g
