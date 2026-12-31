import type { promoCodes } from './promo-codes.tables'

export type PromoCodeRow = typeof promoCodes.$inferSelect

export type NewPromoCodeRow = typeof promoCodes.$inferInsert

export type PromoCodeChanges = Partial<NewPromoCodeRow>
