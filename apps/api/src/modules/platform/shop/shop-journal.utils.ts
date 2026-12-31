import {
  JOURNAL_ACTION,
  JOURNAL_FIELD,
  type JournalAction,
  type JournalChangeRecord,
  type NewJournalEntry,
} from '@/modules/platform/journal'
import {
  CONTACTS_SUBJECT_NAME,
  DELIVERY_PRICES_SUBJECT_NAME,
} from './shop.constants'
import type {
  JournalSubject,
  PickupShopRow,
  ShopSettingsRow,
} from './shop.types'

function toChangedEntry(
  action: JournalAction,
  subject: JournalSubject,
  values: JournalChangeRecord[],
): NewJournalEntry | undefined {
  const changes = values.filter((change) => change.before !== change.after)

  if (changes.length === 0) return

  return { action, ...subject, changes }
}

export function toContactsEntry(
  before: ShopSettingsRow,
  after: ShopSettingsRow,
): NewJournalEntry | undefined {
  const subject = { subjectId: after.id, subjectName: CONTACTS_SUBJECT_NAME }

  return toChangedEntry(JOURNAL_ACTION.SHOP_CONTACTS_CHANGED, subject, [
    { field: JOURNAL_FIELD.PHONE, before: before.phone, after: after.phone },
    { field: JOURNAL_FIELD.EMAIL, before: before.email, after: after.email },
  ])
}

export function toPricesEntry(
  before: ShopSettingsRow,
  after: ShopSettingsRow,
): NewJournalEntry | undefined {
  const subject = {
    subjectId: after.id,
    subjectName: DELIVERY_PRICES_SUBJECT_NAME,
  }

  return toChangedEntry(JOURNAL_ACTION.DELIVERY_PRICES_CHANGED, subject, [
    {
      field: JOURNAL_FIELD.COURIER_PRICE,
      before: String(before.courierPrice),
      after: String(after.courierPrice),
    },
    {
      field: JOURNAL_FIELD.FREE_COURIER_FROM,
      before: String(before.freeCourierFrom),
      after: String(after.freeCourierFrom),
    },
  ])
}

export function toShopCreationEntry({
  id,
  name,
}: PickupShopRow): NewJournalEntry {
  return {
    action: JOURNAL_ACTION.PICKUP_SHOP_CREATED,
    subjectId: id,
    subjectName: name,
    changes: [],
  }
}

export function toShopEntry(
  before: PickupShopRow,
  after: PickupShopRow,
): NewJournalEntry | undefined {
  const subject = { subjectId: after.id, subjectName: after.name }

  return toChangedEntry(JOURNAL_ACTION.PICKUP_SHOP_CHANGED, subject, [
    { field: JOURNAL_FIELD.NAME, before: before.name, after: after.name },
    {
      field: JOURNAL_FIELD.ADDRESS,
      before: before.address,
      after: after.address,
    },
    {
      field: JOURNAL_FIELD.OPENING_HOURS,
      before: before.openingHours,
      after: after.openingHours,
    },
    {
      field: JOURNAL_FIELD.IS_OPEN,
      before: String(!before.closedAt),
      after: String(!after.closedAt),
    },
  ])
}
