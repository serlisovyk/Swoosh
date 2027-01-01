import type { Config } from 'jest'

const jestConfig: Config = {
  roots: ['<rootDir>/src'],
  maxWorkers: '50%',
  testEnvironment: 'jsdom',
  extensionsToTreatAsEsm: ['.ts', '.tsx'],
  moduleNameMapper: {
    '\\.css$': 'identity-obj-proxy',
    '^@ui/(.*)$': '<rootDir>/src/$1',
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
    '!src/**/*.{spec,stories,types,constants}.{ts,tsx}',
    '!src/**/index.ts',
    '!src/tests/**',
  ],
  coverageThreshold: {
    global: { statements: 97, branches: 94, functions: 98, lines: 98 },
  },
}

export default jestConfig
