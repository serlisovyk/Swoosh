import type { Config } from 'jest'

const jestConfig: Config = {
  roots: ['<rootDir>/src'],
  testEnvironment: 'jsdom',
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
}

export default jestConfig
