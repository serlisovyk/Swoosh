import { findOption, readChoice, readSearch } from '@/shared/list'
import { LEADS_PAGE_SIZE, STATUS_OPTIONS } from '../../constants'
import type { GuestLeadsInput, LeadsAddress, LeadsInput } from '../../types'

export function readLeadsAddress(searchParams: URLSearchParams): LeadsAddress {
  return {
    status: readChoice(STATUS_OPTIONS, searchParams.get('status')),
    search: readSearch(searchParams.get('search') ?? ''),
  }
}

export function toLeadsInput(
  { status, search }: LeadsAddress,
  page: number,
): LeadsInput {
  const chosenStatus = findOption(STATUS_OPTIONS, status)?.status

  return {
    page,
    pageSize: LEADS_PAGE_SIZE,
    ...(chosenStatus && { status: chosenStatus }),
    ...(search && { search }),
  }
}

export function toGuestLeadsInput(
  address: LeadsAddress,
  page: number,
): GuestLeadsInput {
  const { search, ...input } = toLeadsInput(address, page)

  return input
}
