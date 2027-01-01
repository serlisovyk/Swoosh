import type { Config } from 'jest'

const jestConfig: Config = {
  roots: ['<rootDir>/src'],
  maxWorkers: '75%',
  testEnvironment: 'jsdom',
  setupFiles: ['<rootDir>/jest.setup.ts'],
  extensionsToTreatAsEsm: ['.ts', '.tsx'],
  moduleNameMapper: {
    '\\.css$': 'identity-obj-proxy',
    '^@/(.*)$': '<rootDir>/src/$1',
    '^@ui/(.*)$': '<rootDir>/../../packages/ui/src/$1',
  },
  transform: {
    '\\.tsx?$': [
      '@swc/jest',
      { jsc: { transform: { react: { runtime: 'automatic' } } } },
    ],
  },
  coverageReporters: ['text-summary'],
  collectCoverageFrom: [
    'src/**/*.{ts,tsx}',
    '!src/**/*.{spec,types,constants}.{ts,tsx}',
    '!src/**/index.ts',
    '!src/tests/**',
    '!src/shared/graphql/generated.ts',
  ],
  coverageThreshold: {
    global: { statements: 94, branches: 95, functions: 90, lines: 94 },
  },
}

export default jestConfig
