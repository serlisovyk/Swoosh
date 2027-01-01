import type { Config } from 'jest'

const jestConfig: Config = {
  roots: ['<rootDir>/src'],
  maxWorkers: '50%',
  testEnvironment: '<rootDir>/jest.environment.ts',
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
      {
        jsc: {
          transform: {
            react: { runtime: 'automatic' },
            optimizer: {
              globals: { vars: { 'import.meta.env': 'process.env' } },
            },
          },
        },
      },
    ],
  },
  coverageReporters: ['text-summary'],
  collectCoverageFrom: [
    'src/**/*.{ts,tsx}',
    '!src/**/*.{spec,types,constants,d}.{ts,tsx}',
    '!src/**/index.ts',
    '!src/tests/**',
    '!src/shared/graphql/generated.ts',
  ],
  coverageThreshold: {
    global: { statements: 96, branches: 92, functions: 95, lines: 97 },
  },
}

export default jestConfig
