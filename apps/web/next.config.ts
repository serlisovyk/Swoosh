import { resolve } from 'node:path'
import type { NextConfig } from 'next'
import { readPublicEnv, readServerEnv } from './src/shared/config/env'

const REPOSITORY_ROOT = resolve(import.meta.dirname, '../..')

readPublicEnv()
readServerEnv()

const nextConfig: NextConfig = {
  reactCompiler: true,
  cacheComponents: true,
  partialPrefetching: true,
  turbopack: { root: REPOSITORY_ROOT },
  agentRules: false,
  experimental: { agentUpgrade: false },
}

export default nextConfig
