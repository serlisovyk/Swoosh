import type { Config } from 'jest'

process.env.TZ = 'Pacific/Kiritimati'

const config: Config = {
  roots: ['<rootDir>/src'],
  transform: { '\\.ts$': ['@swc/jest', { swcrc: false }] },
}

export default config
