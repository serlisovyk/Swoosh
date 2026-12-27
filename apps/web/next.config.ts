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

const SECURITY_HEADERS = [
  { key: 'Content-Security-Policy', value: "frame-ancestors 'none'" },
  { key: 'X-Content-Type-Options', value: 'nosniff' },
  { key: 'Referrer-Policy', value: 'strict-origin-when-cross-origin' },
  {
    key: 'Permissions-Policy',
    value: 'camera=(), microphone=(), geolocation=()',
  },
]

const nextConfig: NextConfig = {
  poweredByHeader: false,
  reactCompiler: true,
  cacheComponents: true,
  partialPrefetching: true,
  turbopack: { root: REPOSITORY_ROOT },
  images: { deviceSizes: [360, 768, 1920], imageSizes: [] },
  agentRules: false,
  experimental: { agentUpgrade: false },
  headers: () => [{ source: '/:path*', headers: SECURITY_HEADERS }],
}

export default nextConfig
