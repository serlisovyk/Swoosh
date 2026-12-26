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

const ROLES = [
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
  'models',
  'decorator',
  'guard',
  'filter',
  'exception',
  'utils',
  'config',
  'enums',
  'constants',
  'types',
]

const BASE_GROUPS = [
  { groupName: 'framework', elementNamePattern: FRAMEWORK_PACKAGES },
  { groupName: 'workspace', elementNamePattern: ['@swoosh/**'] },
]

const aliasGroups = ROLES.map((role) => ({
  groupName: `alias-${role}`,
  elementNamePattern: [`@ui/${role}`],
}))

const parentGroups = ROLES.map((role) => ({
  groupName: `parent-${role}`,
  elementNamePattern: [`../**/*.${role}`],
}))

const parentFolderGroups = ROLES.map((role) => ({
  groupName: `parent-folder-${role}`,
  elementNamePattern: [`../**/${role}`, `../**/${role}/**`],
}))

const siblingGroups = ROLES.map((role) => ({
  groupName: `sibling-${role}`,
  elementNamePattern: [`./**/*.${role}`],
}))

const templateGroup = {
  groupName: 'sibling-templates',
  elementNamePattern: ['./templates/*'],
}

const toNames = (groups: { groupName: string }[]) =>
  groups.map(({ groupName }) => groupName)

const PACKAGE_GROUPS = ['builtin', 'framework', 'external', 'workspace']

export default defineConfig({
  semi: false,
  singleQuote: true,
  trailingComma: 'all',
  printWidth: 80,
  sortPackageJson: false,
  sortImports: {
    internalPattern: ['~/', '@/', '@tests/'],
    newlinesBetween: false,
    customGroups: [
      ...BASE_GROUPS,
      ...aliasGroups,
      ...parentFolderGroups,
      ...parentGroups,
      ...siblingGroups,
      templateGroup,
    ],
    groups: [
      ...PACKAGE_GROUPS,
      ['internal', 'subpath'],
      ...toNames(aliasGroups),
      ...toNames(parentGroups),
      'parent',
      ...toNames(parentFolderGroups),
      ...toNames(siblingGroups.slice(0, ROLES.indexOf('input'))),
      templateGroup.groupName,
      ...toNames(siblingGroups.slice(ROLES.indexOf('input'))),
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
  ],
})
