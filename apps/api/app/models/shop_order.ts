import { DateTime } from 'luxon'
import { BaseModel, belongsTo, column, hasMany } from '@adonisjs/lucid/orm'
import type { BelongsTo, HasMany } from '@adonisjs/lucid/types/relations'
import ShopCustomer from '#models/shop_customer'
import ShopOrderItem from '#models/shop_order_item'

export default class ShopOrder extends BaseModel {
  static table = 'shop_orders'

  @column({ isPrimary: true })
  declare id: number

  @column()
  declare orderNumber: string

  @column()
  declare customerId: number

  @column()
  declare status: 'pending' | 'confirmed' | 'shipped' | 'delivered' | 'cancelled'

  @column()
  declare paymentMethod: 'cod'

  @column()
  declare paymentStatus: 'pending' | 'paid'

  @column()
  declare subtotal: number

  @column()
  declare total: number

  @column()
  declare currency: string

  @column()
  declare notes: string | null

  @belongsTo(() => ShopCustomer, { foreignKey: 'customerId' })
  declare customer: BelongsTo<typeof ShopCustomer>

  @hasMany(() => ShopOrderItem, { foreignKey: 'orderId' })
  declare items: HasMany<typeof ShopOrderItem>

  @column.dateTime({ autoCreate: true })
  declare createdAt: DateTime

  @column.dateTime({ autoCreate: true, autoUpdate: true })
  declare updatedAt: DateTime | null
}