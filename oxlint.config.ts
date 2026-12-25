import { defineConfig } from 'oxlint'

const UNSPLIT_FILES = [
  'apps/api/tests/integration/forms/individual-orders/individual-orders.integration.spec.ts',
  'apps/api/tests/integration/identity/account/account-deletion.integration.spec.ts',
  'apps/api/tests/integration/identity/auth/email-change.integration.spec.ts',
  'apps/api/tests/integration/identity/auth/email-confirmation.integration.spec.ts',
  'apps/api/tests/integration/identity/auth/password-reset.integration.spec.ts',
  'apps/api/tests/integration/platform/uploads/uploads.integration.spec.ts',
  'apps/api/tests/integration/sales/cart/cart-promo-code.integration.spec.ts',
  'apps/api/tests/integration/sales/cart/cart.integration.spec.ts',
  'apps/api/tests/integration/sales/orders/order-status.integration.spec.ts',
  'apps/api/tests/integration/sales/orders/orders.integration.spec.ts',
  'apps/api/tests/integration/sales/payments/payments.integration.spec.ts',
]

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
      ],
      plugins: ['react', 'jsx-a11y'],
      rules: {
        'react/rules-of-hooks': 'error',
        'react/hooks': 'off',
        'react/exhaustive-effect-dependencies': 'off',
        'react/react-in-jsx-scope': 'off',
      },
    },
    { files: ['apps/web/**/*.{ts,tsx}'], plugins: ['nextjs'] },
    {
      files: ['**/*.spec.{ts,tsx}'],
      plugins: ['jest'],
      rules: {
        'jest/prefer-importing-jest-globals': 'error',
        'jest/padding-around-all': 'error',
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
    { files: UNSPLIT_FILES, rules: { 'max-lines': 'off' } },
  ],
})
