import { randomUUID } from 'node:crypto'
import { Injectable } from '@nestjs/common'
import { FIELD_ERROR_CODE } from '@swoosh/shared'
import type { Transaction } from '@/common/database'
import { ValidationException } from '@/common/validation'
import { ProductsRepository } from './products.repository'
import type { ColorInput } from './products.input'
import { findLeftOutSizeIds } from './products.utils'

@Injectable()
export class ProductColorsService {
  constructor(private readonly productsRepository: ProductsRepository) {}

  async save(
    productId: string,
    colors: ColorInput[],
    transaction: Transaction,
  ): Promise<void> {
    const savedRows = await this.productsRepository.findColorSizes(
      [productId],
      transaction,
    )

    const ownIds = savedRows.map(({ color }) => color.id)

    const keptIds = colors.flatMap(({ id }) => (id ? [id] : []))

    const isEachOwn = keptIds.every((id) => ownIds.includes(id))
    const isEachOnce = new Set(keptIds).size === keptIds.length

    if (!isEachOwn || !isEachOnce) {
      throw new ValidationException({ colors: FIELD_ERROR_CODE.INVALID })
    }

    const colorsToSave = colors.map(({ id, name, hex, sizes }) => ({
      id: id ?? randomUUID(),
      name,
      hex,
      sizes,
    }))

    const removedStocks = await this.productsRepository.removeSizes(
      findLeftOutSizeIds(savedRows, colorsToSave),
      transaction,
    )

    if (removedStocks.some((stock) => stock > 0)) {
      throw new ValidationException({ colors: FIELD_ERROR_CODE.INVALID })
    }

    await this.productsRepository.replaceColors(
      productId,
      colorsToSave,
      transaction,
    )
  }
}
