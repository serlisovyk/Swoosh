import type { pickupShops, shopSettings } from './shop.tables'

export type ShopSettingsRow = typeof shopSettings.$inferSelect

export type PickupShopRow = typeof pickupShops.$inferSelect
