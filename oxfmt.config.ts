import { defineConfig } from 'oxfmt'

const FRAMEWORK_PACKAGES = [
  '@nestjs/**',
  'next',
  'next/**',
  'react',
  'react/**',
  'react-dom',
  'react-dom/**',
  'vite',
]

const API_ROLES = [
  'module',
  'resolver',
  'controller',
  'middleware',
  'service',
  'repository',
  'storage',
  'schema',
  'tables',
  'input',
  'decorator',
  'guard',
  'filter',
  'exception',
  'utils',
  'config',
  'constants',
  'types',
]

const BASE_GROUPS = [
  { groupName: 'framework', elementNamePattern: FRAMEWORK_PACKAGES },
  { groupName: 'workspace', elementNamePattern: ['@swoosh/**'] },
]

const apiParentGroups = API_ROLES.map((role) => ({
  groupName: `parent-${role}`,
  elementNamePattern: [`../**/*.${role}`],
}))

const apiSiblingGroups = API_ROLES.map((role) => ({
  groupName: `sibling-${role}`,
  elementNamePattern: [`./**/*.${role}`],
}))

const PACKAGE_GROUPS = ['builtin', 'framework', 'external', 'workspace']

export default defineConfig({
  semi: false,
  singleQuote: true,
  trailingComma: 'all',
  printWidth: 80,
  sortPackageJson: false,
  sortImports: {
    newlinesBetween: false,
    customGroups: BASE_GROUPS,
    groups: [
      ...PACKAGE_GROUPS,
      ['internal', 'subpath'],
      'parent',
      ['sibling', 'index'],
      'style',
      'unknown',
    ],
  },
  ignorePatterns: [
    'pnpm-lock.yaml',
    '.claude/worktrees/**',
    '**/drizzle/**',
    'schema.graphql',
  ],
  overrides: [
    {
      files: ['**/*.md'],
      options: { printWidth: 100, proseWrap: 'always' },
    },
    {
      files: ['apps/api/**/*.ts'],
      options: {
        sortImports: {
          newlinesBetween: false,
          customGroups: [
            ...BASE_GROUPS,
            ...apiParentGroups,
            ...apiSiblingGroups,
          ],
          groups: [
            ...PACKAGE_GROUPS,
            ['internal', 'subpath'],
            ...apiParentGroups.map(({ groupName }) => groupName),
            'parent',
            ...apiSiblingGroups.map(({ groupName }) => groupName),
            ['sibling', 'index'],
            'unknown',
          ],
        },
      },
    },
  ],
})
