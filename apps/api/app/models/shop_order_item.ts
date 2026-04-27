import { DateTime } from 'luxon'
import { BaseModel, belongsTo, column } from '@adonisjs/lucid/orm'
import type { BelongsTo } from '@adonisjs/lucid/types/relations'
import ShopOrder from '#models/shop_order'

export default class ShopOrderItem extends BaseModel {
  static table = 'shop_order_items'

  @column({ isPrimary: true })
  declare id: number

  @column()
  declare orderId: number

  @column()
  declare shopProductId: number | null

  @column()
  declare productName: string

  @column()
  declare productSlug: string

  @column()
  declare imageUrl: string

  @column()
  declare size: string

  @column()
  declare unitPrice: number

  @column()
  declare quantity: number

  @column()
  declare lineTotal: number

  @belongsTo(() => ShopOrder, { foreignKey: 'orderId' })
  declare order: BelongsTo<typeof ShopOrder>

  @column.dateTime({ autoCreate: true })
  declare createdAt: DateTime

  @column.dateTime({ autoCreate: true, autoUpdate: true })
  declare updatedAt: DateTime | null
}