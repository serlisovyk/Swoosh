import { readSiteEnv } from '@/shared/config'

export function toAbsoluteUrl(path: string) {
  return new URL(path, readSiteEnv().webUrl).href
}
