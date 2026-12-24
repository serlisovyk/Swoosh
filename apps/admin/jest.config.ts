import type { Config } from 'jest'

const config: Config = {
  roots: ['<rootDir>/src'],
  testEnvironment: 'jsdom',
  extensionsToTreatAsEsm: ['.ts', '.tsx'],
  moduleNameMapper: {
    '\\.css$': 'identity-obj-proxy',
    '^@ui/(.*)$': '<rootDir>/../../packages/ui/src/$1',
  },
  transform: {
    '\\.tsx?$': [
      '@swc/jest',
      { jsc: { transform: { react: { runtime: 'automatic' } } } },
    ],
  },
}

export default config
