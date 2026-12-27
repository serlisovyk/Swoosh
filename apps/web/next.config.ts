import { resolve } from 'node:path'
import type { NextConfig } from 'next'
import {
  readPublicEnv,
  readServerEnv,
  readSiteEnv,
} from './src/shared/config/env'

const REPOSITORY_ROOT = resolve(import.meta.dirname, '../..')

readPublicEnv()
readServerEnv()
readSiteEnv()

const nextConfig: NextConfig = {
  reactCompiler: true,
  cacheComponents: true,
  partialPrefetching: true,
  turbopack: { root: REPOSITORY_ROOT },
  images: { deviceSizes: [360, 768, 1920], imageSizes: [] },
  agentRules: false,
  experimental: { agentUpgrade: false },
}

export default nextConfig
