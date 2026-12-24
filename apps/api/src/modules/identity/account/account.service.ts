import { Injectable } from '@nestjs/common'
import { DatabaseService } from '@/common/database'
import { ValidationException } from '@/common/validation'
import { ReviewsService } from '@/modules/catalog/reviews'
import { WRONG_CURRENT_PASSWORD } from '@/modules/identity/auth'
import { UsersService, type User } from '@/modules/identity/users'
import { CartService } from '@/modules/sales/cart'
import { OrdersService } from '@/modules/sales/orders'
import type { DeleteAccountInput } from './account.input'

@Injectable()
export class AccountService {
  constructor(
    private readonly usersService: UsersService,
    private readonly cartService: CartService,
    private readonly ordersService: OrdersService,
    private readonly reviewsService: ReviewsService,
    private readonly databaseService: DatabaseService,
  ) {}

  async delete(
    { email }: User,
    { currentPassword }: DeleteAccountInput,
  ): Promise<void> {
    const user = await this.usersService.findByPassword(email, currentPassword)

    if (!user) throw new ValidationException(WRONG_CURRENT_PASSWORD)

    await this.databaseService.db.transaction(async (transaction) => {
      await this.cartService.lockOfUser(user.id, transaction)
      await this.ordersService.lockPlacedBy(user.id, transaction)

      const isCurrent = await this.usersService.lockForRemoval(
        user,
        transaction,
      )

      if (!isCurrent) throw new ValidationException(WRONG_CURRENT_PASSWORD)

      await this.reviewsService.discardPhotosOfAuthor(user.id, transaction)
      await this.usersService.remove(user.id, transaction)
    })
  }
}
