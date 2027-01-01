import type { Config } from 'jest'

process.env.TZ = 'Pacific/Kiritimati'

const jestConfig: Config = {
  roots: ['<rootDir>/src'],
  maxWorkers: '50%',
  transform: { '\\.ts$': ['@swc/jest', { swcrc: false }] },
  coverageReporters: ['text-summary'],
  collectCoverageFrom: [
    'src/**/*.ts',
    '!src/**/*.{spec,types,constants}.ts',
    '!src/**/index.ts',
  ],
  coverageThreshold: {
    global: { statements: 95, branches: 95, functions: 95, lines: 95 },
  },
}

export default jestConfig
