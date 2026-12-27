import { randomUUID } from 'node:crypto'
import { Injectable } from '@nestjs/common'
import type { JobDefinition } from '@/common/jobs'
import type { AddedJob } from './demo-data.types'

@Injectable()
export class LocalJobsService {
  private readonly definitions = new Map<string, JobDefinition>()

  private added: AddedJob[] = []

  register<T extends object>(definition: JobDefinition<T>): void {
    this.definitions.set(definition.name, definition)
  }

  add(name: string, data: object): Promise<void> {
    this.added.push({ name, data })

    return Promise.resolve()
  }

  addMany(name: string, items: object[]): Promise<void> {
    this.added.push(...items.map((data) => ({ name, data })))

    return Promise.resolve()
  }

  async run(): Promise<void> {
    const jobs = this.added

    this.added = []

    for (const { name, data } of jobs) {
      await this.definitions.get(name)?.handle(data, randomUUID())
    }
  }
}
