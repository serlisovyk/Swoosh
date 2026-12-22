import type { INestApplication } from '@nestjs/common'

export interface ProbeAnswer {
  status: number
  text: string
}

export interface ProbeApp {
  app: INestApplication
  url: string
  send: (body: unknown, init?: RequestInit) => Promise<ProbeAnswer>
}
