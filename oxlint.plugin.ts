import type { RuleTester } from 'oxlint/plugins-dev'

type Rule = Parameters<RuleTester['run']>[1]

const TYPES_MESSAGE = 'Move the type to a `*.types.ts` file.'

const rules: Record<string, Rule> = {
  'no-types-here': {
    create: (context) => ({
      TSTypeAliasDeclaration(node) {
        context.report({ node, message: TYPES_MESSAGE })
      },
      TSInterfaceDeclaration(node) {
        context.report({ node, message: TYPES_MESSAGE })
      },
    }),
  },
  'no-export-all': {
    create: (context) => ({
      ExportAllDeclaration(node) {
        context.report({
          node,
          message: 'Name what is exported: `export { name } from`.',
        })
      },
    }),
  },
  'no-returned-ternary': {
    create: (context) => ({
      ReturnStatement(node) {
        if (node.argument?.type !== 'ConditionalExpression') return

        context.report({
          node,
          message: 'Leave early with `if (…) return`, then return the value.',
        })
      },
    }),
  },
  'no-inline-intersection': {
    create: (context) => ({
      TSIntersectionType(node) {
        const kinds = node.types.map(({ type }) => type)

        if (!kinds.includes('TSTypeLiteral')) return

        if (!kinds.includes('TSTypeReference')) return

        context.report({
          node,
          message:
            'Name the shape: an `interface` that extends the other type.',
        })
      },
    }),
  },
  'no-comments': {
    create: (context) => ({
      Program() {
        for (const comment of context.sourceCode.getAllComments()) {
          if (comment.type === 'Shebang') continue

          context.report({
            node: comment,
            message: 'No comments: say it with a name or in `ai/`.',
          })
        }
      },
    }),
  },
}

export default { meta: { name: 'swoosh' }, rules }
