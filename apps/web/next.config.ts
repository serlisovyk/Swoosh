import { resolve } from 'node:path'
import type { NextConfig } from 'next'

const REPOSITORY_ROOT = resolve(import.meta.dirname, '../..')

const nextConfig: NextConfig = {
  reactCompiler: true,
  turbopack: { root: REPOSITORY_ROOT },
  agentRules: false,
  experimental: { agentUpgrade: false },
}

export default nextConfig
