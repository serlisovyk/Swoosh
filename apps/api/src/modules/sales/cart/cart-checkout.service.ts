import { Injectable } from '@nestjs/common'
import type { Transaction } from '@/common/database'
import { ProductsService } from '@/modules/catalog/products'
import { PromoCodesService } from '@/modules/sales/promo-codes'
import { CartRepository } from './cart.repository'
import {
  toCart,
  toCartOwner,
  toFullPriceSum,
  withPromoCode,
} from './cart.utils'
import type { TakenCart, Visitor } from './cart.types'

@Injectable()
export class CartCheckoutService {
  constructor(
    private readonly cartRepository: CartRepository,
    private readonly productsService: ProductsService,
    private readonly promoCodesService: PromoCodesService,
  ) {}

  async lockForOrder(
    visitor: Visitor,
    transaction: Transaction,
  ): Promise<boolean> {
    const owner = toCartOwner(visitor)

    if (!owner) return false

    const cartId = await this.cartRepository.lockAndProlong(owner, transaction)

    return Boolean(cartId)
  }

  async lockOfUser(userId: string, transaction: Transaction): Promise<void> {
    await this.cartRepository.lockAndProlong({ userId }, transaction)
  }

  async takeForOrder(
    visitor: Visitor,
    transaction: Transaction,
  ): Promise<TakenCart> {
    const owner = toCartOwner(visitor)

    const rows = owner
      ? await this.cartRepository.findItems(owner, transaction)
      : []

    const { sizes, productIdBySizeId } = await this.productsService.lockSizes(
      rows.map(({ sizeId }) => sizeId),
      transaction,
    )

    const cart = toCart(rows, sizes)

    if (!owner) return { cart, promoCodeId: null, productIdBySizeId }

    const promoCodeId = await this.cartRepository.findPromoCodeId(
      owner,
      transaction,
    )

    const promoCode = promoCodeId
      ? await this.promoCodesService.spend(
          promoCodeId,
          toFullPriceSum(cart.items),
          transaction,
        )
      : undefined

    await this.cartRepository.delete(owner, transaction)

    return {
      cart: withPromoCode(cart, promoCode),
      promoCodeId: promoCodeId ?? null,
      productIdBySizeId,
    }
  }
}
