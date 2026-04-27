import { DateTime } from 'luxon'
import { BaseModel, belongsTo, column } from '@adonisjs/lucid/orm'
import type { BelongsTo } from '@adonisjs/lucid/types/relations'
import ShopProduct from '#models/shop_product'
import Upload from '#models/upload'

export default class ShopProductImage extends BaseModel {
  static table = 'shop_product_images'

  @column({ isPrimary: true })
  declare id: number

  @column()
  declare productId: number

  @column()
  declare uploadId: number

  @column()
  declare sortOrder: number

  @belongsTo(() => ShopProduct, {
    foreignKey: 'productId',
  })
  declare product: BelongsTo<typeof ShopProduct>

  @belongsTo(() => Upload, {
    foreignKey: 'uploadId',
  })
  declare upload: BelongsTo<typeof Upload>

  @column.dateTime({ autoCreate: true })
  declare createdAt: DateTime

  @column.dateTime({ autoCreate: true, autoUpdate: true })
  declare updatedAt: DateTime | null
}