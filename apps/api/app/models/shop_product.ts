import { DateTime } from 'luxon'
import { BaseModel, belongsTo, column, hasMany } from '@adonisjs/lucid/orm'
import type { BelongsTo, HasMany } from '@adonisjs/lucid/types/relations'
import ShopProductImage from '#models/shop_product_image'
import Upload from '#models/upload'

const serializeStringArray = (value: string[] | null | undefined) => JSON.stringify(value ?? [])
const parseStringArray = (value: string | string[] | null) => {
  if (Array.isArray(value)) {
    return value
  }

  if (!value) {
    return []
  }

  return JSON.parse(value) as string[]
}

const serializeDetailItems = (value: Array<{ label: string; value: string }> | null | undefined) => JSON.stringify(value ?? [])
const parseDetailItems = (value: string | Array<{ label: string; value: string }> | null) => {
  if (Array.isArray(value)) {
    return value
  }

  if (!value) {
    return []
  }

  return JSON.parse(value) as Array<{ label: string; value: string }>
}

export default class ShopProduct extends BaseModel {
  static table = 'shop_products'

  @column({ isPrimary: true })
  declare id: number

  @column()
  declare name: string

  @column()
  declare slug: string

  @column()
  declare description: string | null

  @column()
  declare categoryLabel: string | null

  @column()
  declare ctaLabel: string | null

  @column()
  declare enableCartButton: boolean

  @column()
  declare cartButtonText: string | null

  @column()
  declare enableOrderButton: boolean

  @column()
  declare orderButtonText: string | null

  @column()
  declare orderButtonSubText: string | null

  @column()
  declare shippingBadge: string | null

  @column()
  declare estimatedDeliveryText: string | null

  @column()
  declare returnPolicyText: string | null

  @column()
  declare viewerCount: number | null

  @column()
  declare imageUrl: string

  @column()
  declare bannerUploadId: number | null

  @column()
  declare secondaryImageUrl: string | null

  @column({
    prepare: serializeStringArray,
    consume: parseStringArray,
  })
  declare gallery: string[]

  @column({
    prepare: serializeStringArray,
    consume: parseStringArray,
  })
  declare sizes: string[]

  @column({
    prepare: serializeDetailItems,
    consume: parseDetailItems,
  })
  declare detailItems: Array<{ label: string; value: string }>

  @column()
  declare price: number

  @column()
  declare compareAtPrice: number | null

  @column()
  declare saleLabel: string | null

  @column()
  declare isFeatured: boolean

  @column()
  declare isActive: boolean

  @column()
  declare sortOrder: number

  @belongsTo(() => Upload, {
    foreignKey: 'bannerUploadId',
  })
  declare bannerUpload: BelongsTo<typeof Upload>

  @hasMany(() => ShopProductImage, {
    foreignKey: 'productId',
  })
  declare productImages: HasMany<typeof ShopProductImage>

  @column.dateTime({ autoCreate: true })
  declare createdAt: DateTime

  @column.dateTime({ autoCreate: true, autoUpdate: true })
  declare updatedAt: DateTime | null
}