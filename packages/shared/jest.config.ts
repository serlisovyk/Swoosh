import type { Config } from 'jest'

const config: Config = {
  roots: ['<rootDir>/src'],
  transform: { '\\.ts$': ['@swc/jest', { swcrc: false }] },
}

export default config
