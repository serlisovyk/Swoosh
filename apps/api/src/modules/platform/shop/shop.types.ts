import type { pickupShops, shopSettings } from './shop.tables'

export type ShopSettingsRow = typeof shopSettings.$inferSelect

export type PickupShopRow = typeof pickupShops.$inferSelect

export type NewPickupShopRow = typeof pickupShops.$inferInsert

export type ShopSettingsChanges = Partial<Omit<ShopSettingsRow, 'id'>>

export type PickupShopChanges = Partial<Omit<PickupShopRow, 'id' | 'createdAt'>>

export interface JournalSubject {
  subjectId: string
  subjectName: string
}
