import { DEEPEST_HEADING_LEVEL, TOP_HEADING_LEVEL } from '../../constants'
import type { MarkdownNode } from '../../types'

function findHeadings(node: MarkdownNode): MarkdownNode[] {
  if (node.type === 'heading') return [node]

  return (node.children ?? []).flatMap(findHeadings)
}

export function startHeadingsAtTopLevel() {
  return (tree: MarkdownNode) => {
    const headings = findHeadings(tree)

    const depths = headings.map(({ depth = 1 }) => depth)
    const shift = TOP_HEADING_LEVEL - Math.min(...depths)

    for (const heading of headings) {
      const depth = (heading.depth ?? 1) + shift

      heading.depth = Math.min(depth, DEEPEST_HEADING_LEVEL)
    }
  }
}
