import {
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common'
import { DatabaseService, type Transaction } from '@/common/database'
import { rethrowAsFieldErrors } from '@/common/validation'
import type { User } from '@/modules/identity/users'
import { JournalService } from '@/modules/platform/journal'
import { ShopRepository } from './shop.repository'
import type {
  DeliveryPricesInput,
  PickupShopInput,
  ShopContactsInput,
} from './shop.input'
import type { AdminPickupShop } from './shop.models'
import {
  toContactsEntry,
  toPricesEntry,
  toShopCreationEntry,
  toShopEntry,
} from './shop-journal.utils'
import { isOnlyShop, toAdminPickupShop, toHoursByShopId } from './shop.utils'
import {
  FIELDS_BY_CONSTRAINT,
  LAST_OPEN_SHOP_MESSAGE,
  PICKUP_SHOP_NOT_FOUND_MESSAGE,
} from './shop.constants'
import type {
  PickupShopChanges,
  PickupShopRow,
  ShopSettingsChanges,
  ShopSettingsRow,
} from './shop.types'

@Injectable()
export class ShopService {
  constructor(
    private readonly shopRepository: ShopRepository,
    private readonly journalService: JournalService,
    private readonly databaseService: DatabaseService,
  ) {}

  async findSettings(transaction?: Transaction): Promise<ShopSettingsRow> {
    const settings = await this.shopRepository.findSettings(transaction)

    return this.requireSettings(settings)
  }

  updateContacts(
    input: ShopContactsInput,
    author: User,
  ): Promise<ShopSettingsRow> {
    return this.changeSettings(input, toContactsEntry, author)
  }

  updatePrices(
    input: DeliveryPricesInput,
    author: User,
  ): Promise<ShopSettingsRow> {
    return this.changeSettings(input, toPricesEntry, author)
  }

  findOpenShop(
    id: string,
    transaction?: Transaction,
  ): Promise<PickupShopRow | undefined> {
    return this.shopRepository.findOpenShop(id, transaction)
  }

  async findOpeningHours(
    shopIds: (string | null)[],
    transaction?: Transaction,
  ): Promise<Map<string, string>> {
    const ids = [...new Set(shopIds.filter((id) => id !== null))]

    if (ids.length === 0) return new Map()

    const shops = await this.shopRepository.findOpenShopsByIds(ids, transaction)

    return toHoursByShopId(shops)
  }

  findOpenShops(): Promise<PickupShopRow[]> {
    return this.shopRepository.findOpenShops()
  }

  async findShops(): Promise<AdminPickupShop[]> {
    const shops = await this.shopRepository.findShops()

    return shops.map(toAdminPickupShop)
  }

  createShop(input: PickupShopInput, author: User): Promise<AdminPickupShop> {
    return this.databaseService.db
      .transaction(async (transaction) => {
        const shop = await this.shopRepository.insertShop(input, transaction)
        const entry = toShopCreationEntry(shop)

        await this.journalService.add(entry, author, transaction)

        return toAdminPickupShop(shop)
      })
      .catch(rethrowAsFieldErrors(FIELDS_BY_CONSTRAINT))
  }

  updateShop(
    id: string,
    input: PickupShopInput,
    author: User,
  ): Promise<AdminPickupShop> {
    return this.databaseService.db
      .transaction(async (transaction) => {
        const before = await this.lockShop(id, transaction)

        return this.saveShop(before, input, author, transaction)
      })
      .catch(rethrowAsFieldErrors(FIELDS_BY_CONSTRAINT))
  }

  setShopOpen(
    id: string,
    isOpen: boolean,
    author: User,
  ): Promise<AdminPickupShop> {
    return this.databaseService.db.transaction(async (transaction) => {
      const openIds = isOpen
        ? []
        : await this.shopRepository.lockOpenShopIds(transaction)

      const before = await this.lockShop(id, transaction)

      if (isOnlyShop(openIds, id)) {
        throw new ConflictException(LAST_OPEN_SHOP_MESSAGE)
      }

      const wasOpen = !before.closedAt

      if (isOpen === wasOpen) return toAdminPickupShop(before)

      const changes = { closedAt: isOpen ? null : new Date() }

      return this.saveShop(before, changes, author, transaction)
    })
  }

  private changeSettings(
    changes: ShopSettingsChanges,
    toEntry: typeof toContactsEntry,
    author: User,
  ): Promise<ShopSettingsRow> {
    return this.databaseService.db.transaction(async (transaction) => {
      const locked = await this.shopRepository.lockSettings(transaction)
      const before = this.requireSettings(locked)

      const updated = await this.shopRepository.updateSettings(
        before.id,
        changes,
        transaction,
      )
      const after = this.requireSettings(updated)

      const entry = toEntry(before, after)

      if (entry) await this.journalService.add(entry, author, transaction)

      return after
    })
  }

  private requireSettings(
    settings: ShopSettingsRow | undefined,
  ): ShopSettingsRow {
    if (!settings) throw new Error('The settings of the shop are missing')

    return settings
  }

  private async lockShop(
    id: string,
    transaction: Transaction,
  ): Promise<PickupShopRow> {
    const shop = await this.shopRepository.lockShop(id, transaction)

    if (!shop) throw new NotFoundException(PICKUP_SHOP_NOT_FOUND_MESSAGE)

    return shop
  }

  private async saveShop(
    before: PickupShopRow,
    changes: PickupShopChanges,
    author: User,
    transaction: Transaction,
  ): Promise<AdminPickupShop> {
    const after = await this.shopRepository.updateShop(
      before.id,
      changes,
      transaction,
    )

    if (!after) throw new NotFoundException(PICKUP_SHOP_NOT_FOUND_MESSAGE)

    const entry = toShopEntry(before, after)

    if (entry) await this.journalService.add(entry, author, transaction)

    return toAdminPickupShop(after)
  }
}
