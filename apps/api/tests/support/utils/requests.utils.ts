import type { INestApplication } from '@nestjs/common'
import { DatabaseService } from '@/common/database'
import { REQUEST_STATUS, type RequestStatus } from '@/modules/forms/requests'
import { askAs } from './account.utils'
import { readIdByName } from './forms.utils'
import { ORDER } from './individual-orders.constants'
import type { NewRequestRow, RequestKind, RequestTable } from './requests.types'

export async function insertRequest(
  app: INestApplication,
  { table }: RequestTable,
  {
    name,
    email = ORDER.email,
    phone = ORDER.phone,
    status = 'NEW',
    createdAt,
  }: NewRequestRow,
): Promise<string> {
  const database = app.get(DatabaseService)

  const message = ORDER.message
  const columns = {
    name,
    email,
    message,
    status,
    ...(createdAt && { created_at: createdAt }),
  }
  const row =
    table === 'individual_orders' ? { ...columns, phone } : { ...columns }

  const names = Object.keys(row)
  const places = names.map((_, index) => `$${index + 1}`)

  await database.db.$client.query(
    `insert into ${table} (${names.join()}) values (${places.join()})`,
    Object.values(row),
  )

  return readIdByName(database, table, name)
}

export async function removeRequests(app: INestApplication): Promise<void> {
  const { db } = app.get(DatabaseService)

  await db.$client.query('delete from individual_orders')
  await db.$client.query('delete from contact_requests')
}

export function listRequests(
  app: INestApplication,
  cookie: string,
  { list, input }: RequestKind,
  variables: object = {},
): Promise<unknown> {
  const query = `query ($input: ${input}!) {
    ${list}(input: $input) { total items { name status } }
  }`

  return askAs(app, cookie, query, { input: variables })
}

export function changeRequestStatus(
  app: INestApplication,
  cookie: string,
  { changeStatus }: RequestKind,
  id: string,
  status: string,
): Promise<unknown> {
  const query = `mutation ($id: ID!, $input: RequestStatusInput!) {
    ${changeStatus}(id: $id, input: $input) { name status }
  }`

  return askAs(app, cookie, query, { id, input: { status } })
}

export async function readStatusCounts(
  app: INestApplication,
  cookie: string,
  { list, input }: RequestKind,
  variables: object = {},
): Promise<unknown> {
  const query = `query ($input: ${input}!) {
    ${list}(input: $input) { statusCounts { status count } }
  }`

  return askAs(app, cookie, query, { input: variables })
}

export function toExpectedCounts(
  counts: Partial<Record<RequestStatus, number>>,
): object[] {
  return Object.values(REQUEST_STATUS).map((status) => ({
    status,
    count: counts[status] ?? 0,
  }))
}

export function readRequest(
  app: INestApplication,
  cookie: string,
  { single }: RequestKind,
  id: string,
): Promise<unknown> {
  const query = `query ($id: ID!) {
    ${single}(id: $id) { id name email message status createdAt }
  }`

  return askAs(app, cookie, query, { id })
}

export function changeRequestNote(
  app: INestApplication,
  cookie: string,
  { changeNote }: RequestKind,
  id: string,
  input: object,
): Promise<unknown> {
  const query = `mutation ($id: ID!, $input: RequestNoteInput!) {
    ${changeNote}(id: $id, input: $input) { note noteVersion }
  }`

  return askAs(app, cookie, query, { id, input })
}

export function removeRequest(
  app: INestApplication,
  cookie: string,
  { remove }: RequestKind,
  id: string,
): Promise<unknown> {
  return askAs(app, cookie, `mutation ($id: ID!) { ${remove}(id: $id) }`, {
    id,
  })
}
