import { defineConfig } from 'oxlint'

export default defineConfig({
  plugins: ['eslint', 'typescript', 'unicorn', 'oxc', 'import', 'promise'],
  jsPlugins: ['./oxlint.plugin.ts'],
  categories: { correctness: 'error', suspicious: 'error' },
  options: { typeAware: true, reportUnusedDisableDirectives: 'error' },
  ignorePatterns: ['**/next-env.d.ts', '.claude/worktrees/**'],
  rules: {
    eqeqeq: 'error',
    'no-console': ['error', { allow: ['warn', 'error'] }],
    'no-else-return': 'error',
    'no-unused-vars': [
      'error',
      { argsIgnorePattern: '^_', ignoreRestSiblings: true },
    ],
    'no-nested-ternary': 'error',
    'typescript/consistent-return': 'off',
    'no-var': 'error',
    'prefer-const': 'error',
    'import/no-cycle': 'error',
    'import/no-duplicates': 'error',
    'import/no-unassigned-import': 'off',

    'swoosh/no-returned-ternary': 'error',
    'swoosh/no-inline-intersection': 'error',
    'swoosh/no-comments': 'error',
    'swoosh/no-export-all': 'error',

    'typescript/ban-ts-comment': 'error',
    'typescript/consistent-type-imports': 'error',
    'typescript/no-confusing-void-expression': [
      'error',
      { ignoreArrowShorthand: true },
    ],
    'typescript/no-deprecated': 'error',
    'typescript/no-explicit-any': 'error',
    'typescript/no-floating-promises': ['error', { checkThenables: true }],
    'typescript/no-misused-promises': 'error',
    'typescript/no-non-null-assertion': 'error',
    'typescript/no-unnecessary-condition': 'error',
    'typescript/no-unsafe-argument': 'error',
    'typescript/no-unsafe-assignment': 'error',
    'typescript/no-unsafe-call': 'error',
    'typescript/no-unsafe-member-access': 'error',
    'typescript/no-unsafe-return': 'error',
    'typescript/no-unsafe-class-instance-assignment': 'off',
    'typescript/only-throw-error': 'error',
    'typescript/prefer-nullish-coalescing': 'error',
    'typescript/prefer-optional-chain': 'error',
    'typescript/prefer-promise-reject-errors': 'error',
    'typescript/restrict-plus-operands': 'error',
    'typescript/restrict-template-expressions': [
      'error',
      { allowNumber: true },
    ],
    'typescript/return-await': 'error',
    'typescript/switch-exhaustiveness-check': 'error',
    'typescript/use-unknown-in-catch-callback-variable': 'error',
  },
  overrides: [
    {
      files: ['apps/*/src/**/*.{ts,tsx}', 'packages/*/src/**/*.{ts,tsx}'],
      rules: { 'swoosh/no-types-here': 'error' },
    },
    {
      files: [
        '**/*.types.ts',
        '**/*.enums.ts',
        '**/*.d.ts',
        '**/*.stories.tsx',
        '**/*.spec.{ts,tsx}',
        '**/src/tests/**/*.{ts,tsx}',
        '**/generated/**/*.ts',
      ],
      rules: { 'swoosh/no-types-here': 'off' },
    },
    {
      files: ['apps/api/**/*.ts'],
      rules: {
        'typescript/consistent-type-imports': 'off',
        'typescript/no-extraneous-class': [
          'error',
          { allowWithDecorator: true },
        ],
      },
    },
    {
      files: [
        'apps/web/**/*.{ts,tsx}',
        'apps/admin/**/*.{ts,tsx}',
        'packages/ui/**/*.{ts,tsx}',
        'packages/forms/**/*.{ts,tsx}',
      ],
      plugins: ['react', 'jsx-a11y'],
      rules: {
        'react/rules-of-hooks': 'error',
        'react/hooks': 'off',
        'react/exhaustive-effect-dependencies': 'off',
        'react/react-in-jsx-scope': 'off',
        'react/forbid-elements': [
          'error',
          { forbid: ['h1', 'h2', 'h3', 'h4', 'h5', 'h6'] },
        ],
      },
    },
    {
      files: ['apps/admin/**/*.{ts,tsx}'],
      plugins: ['react'],
      rules: {
        'react/forbid-elements': [
          'error',
          { forbid: ['h1', 'h2', 'h3', 'h4', 'h5', 'h6', 'a'] },
        ],
      },
    },
    { files: ['apps/web/**/*.{ts,tsx}'], plugins: ['nextjs'] },
    {
      files: ['packages/ui/src/components/select/**/*.tsx'],
      plugins: ['jsx-a11y'],
      rules: {
        'jsx-a11y/click-events-have-key-events': 'off',
        'jsx-a11y/interactive-supports-focus': 'off',
        'jsx-a11y/prefer-tag-over-role': 'off',
      },
    },
    {
      files: ['apps/admin/src/features/search/components/**/*.tsx'],
      plugins: ['jsx-a11y'],
      rules: { 'jsx-a11y/prefer-tag-over-role': 'off' },
    },
    {
      files: ['apps/admin/src/features/blog/utils/insert-text/*.ts'],
      rules: { 'typescript/no-deprecated': 'off' },
    },
    {
      files: ['apps/admin/src/features/blog/components/preview-sheet/*.tsx'],
      plugins: ['jsx-a11y'],
      rules: { 'jsx-a11y/no-noninteractive-tabindex': 'off' },
    },
    {
      files: ['**/*.spec.{ts,tsx}'],
      plugins: ['jest', 'react'],
      rules: {
        'jest/prefer-importing-jest-globals': 'error',
        'jest/padding-around-all': 'error',
        'react/forbid-elements': 'off',
      },
    },
    {
      files: ['apps/api/src/**/*.{ts,tsx}'],
      rules: { 'max-lines': ['error', { max: 300 }] },
    },
    {
      files: ['**/*.spec.{ts,tsx}', 'apps/api/tests/**/*.{ts,tsx}'],
      rules: { 'max-lines': ['error', { max: 400 }] },
    },
  ],
})
