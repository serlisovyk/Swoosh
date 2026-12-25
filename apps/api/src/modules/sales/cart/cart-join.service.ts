import { Injectable } from '@nestjs/common'
import { DatabaseService } from '@/common/database'
import { ProductsService } from '@/modules/catalog/products'
import { hashToken } from '@/shared/utils'
import { CartRepository } from './cart.repository'
import { joinItems } from './cart.utils'
import type { Visitor } from './cart.types'

@Injectable()
export class CartJoinService {
  constructor(
    private readonly cartRepository: CartRepository,
    private readonly productsService: ProductsService,
    private readonly databaseService: DatabaseService,
  ) {}

  async joinGuestCart({ userId, token }: Visitor): Promise<void> {
    if (!userId || !token) return

    const guest = { tokenHash: hashToken(token) }

    const ownBefore = await this.cartRepository.findItems({ userId })
    const guestBefore = await this.cartRepository.findItems(guest)

    const seenSizeIds = [...ownBefore, ...guestBefore].map(
      ({ sizeId }) => sizeId,
    )

    const sizes = await this.productsService.findSizes(seenSizeIds)

    await this.databaseService.db.transaction(async (transaction) => {
      const own = { userId }

      const cartId = await this.cartRepository.insertOrProlong(own, transaction)

      const guestId = await this.cartRepository.lockAndProlong(
        guest,
        transaction,
      )

      if (!guestId) return

      const guestItems = await this.cartRepository.findItems(guest, transaction)
      const ownItems = await this.cartRepository.findItems(own, transaction)

      const joined = joinItems(cartId, ownItems, guestItems, sizes)

      if (joined.length > 0) {
        await this.cartRepository.saveItems(joined, transaction)
      }

      const guestPromoCodeId = await this.cartRepository.findPromoCodeId(
        guest,
        transaction,
      )

      if (guestPromoCodeId) {
        await this.cartRepository.setPromoCode(
          cartId,
          guestPromoCodeId,
          transaction,
        )
      }

      await this.cartRepository.delete(guest, transaction)
    })
  }
}
