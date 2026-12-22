import type { Config } from 'jest'

const config: Config = {
  roots: ['<rootDir>/src'],
  extensionsToTreatAsEsm: ['.ts'],
  // The source imports './file.js', as Node needs; Jest has to find './file.ts'.
  moduleNameMapper: { '^(\\.{1,2}/.*)\\.js$': '$1' },
  transform: {
    '\\.ts$': [
      '@swc/jest',
      {
        jsc: {
          parser: { syntax: 'typescript', decorators: true },
          transform: { legacyDecorator: true, decoratorMetadata: true },
        },
      },
    ],
  },
}

export default config
