import type { Config } from 'jest'

const jestConfig: Config = {
  roots: ['<rootDir>/src'],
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
}

export default jestConfig
