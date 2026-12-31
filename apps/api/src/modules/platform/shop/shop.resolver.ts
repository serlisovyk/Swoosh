import { Args, Mutation, Query, Resolver } from '@nestjs/graphql'
import { CurrentUser, Public } from '@/common/access'
import { IdArg } from '@/common/graphql'
import { Roles, USER_ROLE, type User } from '@/modules/identity/users'
import { ShopService } from './shop.service'
import {
  DeliveryPricesInput,
  PickupShopInput,
  ShopContactsInput,
} from './shop.input'
import { AdminPickupShop, DeliveryPrices, ShopContacts } from './shop.models'

@Resolver()
export class ShopResolver {
  constructor(private readonly shopService: ShopService) {}

  @Public()
  @Query(() => ShopContacts, {
    description: 'The phone and the email of the shop; open to anyone',
  })
  shopContacts(): Promise<ShopContacts> {
    return this.shopService.findSettings()
  }

  @Public()
  @Query(() => [AdminPickupShop], {
    description:
      'Every shop for a pickup, also the closed ones, the oldest first; open to anyone',
  })
  adminPickupShops(): Promise<AdminPickupShop[]> {
    return this.shopService.findShops()
  }

  @Roles(USER_ROLE.ADMIN)
  @Mutation(() => ShopContacts, {
    description:
      'Replaces the phone and the email of the shop; for the administrator',
  })
  updateShopContacts(
    @Args('input', { description: 'The new contacts' })
    input: ShopContactsInput,
    @CurrentUser() user: User,
  ): Promise<ShopContacts> {
    return this.shopService.updateContacts(input, user)
  }

  @Roles(USER_ROLE.ADMIN)
  @Mutation(() => DeliveryPrices, {
    description:
      'Replaces the price of the courier and the sum that makes it free; placed orders keep their sums; for the administrator',
  })
  updateDeliveryPrices(
    @Args('input', { description: 'The new prices' })
    input: DeliveryPricesInput,
    @CurrentUser() user: User,
  ): Promise<DeliveryPrices> {
    return this.shopService.updatePrices(input, user)
  }

  @Roles(USER_ROLE.ADMIN)
  @Mutation(() => AdminPickupShop, {
    description: 'Creates an open shop for a pickup; for the administrator',
  })
  createPickupShop(
    @Args('input', { description: 'The values of the new shop' })
    input: PickupShopInput,
    @CurrentUser() user: User,
  ): Promise<AdminPickupShop> {
    return this.shopService.createShop(input, user)
  }

  @Roles(USER_ROLE.ADMIN)
  @Mutation(() => AdminPickupShop, {
    description:
      'Replaces the values of a shop; placed orders keep its name and address of their time; for the administrator',
  })
  updatePickupShop(
    @IdArg() id: string,
    @Args('input', { description: 'The new values of the shop' })
    input: PickupShopInput,
    @CurrentUser() user: User,
  ): Promise<AdminPickupShop> {
    return this.shopService.updateShop(id, input, user)
  }

  @Roles(USER_ROLE.ADMIN)
  @Mutation(() => AdminPickupShop, {
    description:
      'Closes a shop or opens it again; the last open shop can not be closed; for the administrator',
  })
  setPickupShopOpen(
    @IdArg() id: string,
    @Args('isOpen', { description: 'False closes the shop' }) isOpen: boolean,
    @CurrentUser() user: User,
  ): Promise<AdminPickupShop> {
    return this.shopService.setShopOpen(id, isOpen, user)
  }
}
