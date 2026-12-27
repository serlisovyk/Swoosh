import type { Config } from 'jest'

process.env.TZ = 'Pacific/Kiritimati'

const jestConfig: Config = {
  roots: ['<rootDir>/src'],
  maxWorkers: '50%',
  transform: { '\\.ts$': ['@swc/jest', { swcrc: false }] },
}

export default jestConfig
