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
  'validation',
  'utils',
  'config',
  'enums',
  'constants',
  'types',
]

const PARENT_FOLDERS = ['../../../../', '../../../', '../../', '../']

const BASE_GROUPS = [
  { groupName: 'framework', elementNamePattern: FRAMEWORK_PACKAGES },
  { groupName: 'workspace', elementNamePattern: ['@swoosh/**'] },
]

const aliasGroups = ROLES.map((role) => ({
  groupName: `alias-${role}`,
  elementNamePattern: [`@ui/${role}`],
}))

const parentGroups = PARENT_FOLDERS.map((folder) => ({
  files: ROLES.map((role) => ({
    groupName: `${folder}*.${role}`,
    elementNamePattern: [`${folder}**/*.${role}`],
  })),
  folders: ROLES.map((role) => ({
    groupName: `${folder}${role}`,
    elementNamePattern: [`${folder}**/${role}`, `${folder}**/${role}/**`],
  })),
  rest: { groupName: folder, elementNamePattern: [`${folder}**`] },
}))

const siblingGroups = ROLES.map((role) => ({
  groupName: `sibling-${role}`,
  elementNamePattern: [`./**/*.${role}`],
}))

const styleGroup = {
  groupName: 'styles',
  elementNamePattern: ['./**/*.css', '../**/*.css'],
}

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
      styleGroup,
      ...parentGroups.flatMap(({ folders, files, rest }) => [
        ...folders,
        ...files,
        rest,
      ]),
      ...siblingGroups,
      templateGroup,
    ],
    groups: [
      ...PACKAGE_GROUPS,
      ['internal', 'subpath'],
      ...toNames(aliasGroups),
      ...parentGroups.flatMap(({ files, rest, folders }) =>
        toNames([...files, rest, ...folders]),
      ),
      'parent',
      ...toNames(siblingGroups.slice(0, ROLES.indexOf('input'))),
      templateGroup.groupName,
      ...toNames(siblingGroups.slice(ROLES.indexOf('input'))),
      ['sibling', 'index'],
      styleGroup.groupName,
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
