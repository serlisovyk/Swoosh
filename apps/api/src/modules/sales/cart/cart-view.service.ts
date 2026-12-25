import { Injectable } from '@nestjs/common'
import { ProductsService } from '@/modules/catalog/products'
import { PromoCodesService } from '@/modules/sales/promo-codes'
import { CartJoinService } from './cart-join.service'
import { CartRepository } from './cart.repository'
import type { Cart } from './cart.models'
import {
  toCart,
  toCartOwner,
  toFullPriceSum,
  withPromoCode,
} from './cart.utils'
import type { CartAnswer, Visitor } from './cart.types'

@Injectable()
export class CartViewService {
  constructor(
    private readonly cartRepository: CartRepository,
    private readonly productsService: ProductsService,
    private readonly promoCodesService: PromoCodesService,
    private readonly cartJoinService: CartJoinService,
  ) {}

  async find(visitor: Visitor): Promise<CartAnswer> {
    await this.cartJoinService.joinGuestCart(visitor)

    return this.readAnswer(visitor)
  }

  async readAnswer(visitor: Visitor): Promise<CartAnswer> {
    const cart = await this.loadCart(visitor)

    return { cart }
  }

  async toChangedAnswer(
    { userId }: Visitor,
    token: string | undefined,
  ): Promise<CartAnswer> {
    const cart = await this.loadCart({ userId, token })

    if (userId) return { cart }

    return { cart, token }
  }

  async loadCart(visitor: Visitor): Promise<Cart> {
    const owner = toCartOwner(visitor)

    const rows = owner ? await this.cartRepository.findItems(owner) : []

    const sizeIds = rows.map(({ sizeId }) => sizeId)

    const sizes = await this.productsService.findSizes(sizeIds)

    const cart = toCart(rows, sizes)

    const promoCodeId = owner
      ? await this.cartRepository.findPromoCodeId(owner)
      : undefined

    if (!promoCodeId) return cart

    const promoCode = await this.promoCodesService.findApplied(
      promoCodeId,
      toFullPriceSum(cart.items),
    )

    return withPromoCode(cart, promoCode)
  }
}
