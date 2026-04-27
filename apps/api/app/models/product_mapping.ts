import { DateTime } from 'luxon'
import { BaseModel, column } from '@adonisjs/lucid/orm'

export default class ProductMapping extends BaseModel {
  static table = 'product_mappings'

  @column({ isPrimary: true })
  declare id: number

  @column()
  declare hatiriProductId: number

  @column()
  declare hatiriProductName: string

  @column({
    prepare: (value: string[]) => JSON.stringify(value),
    consume: (value: string | string[]) => (typeof value === 'string' ? JSON.parse(value) : value),
  })
  declare tags: string[]

  @column()
  declare vataScore: number

  @column()
  declare pittaScore: number

  @column()
  declare kaphaScore: number

  @column()
  declare bestMatch: 'vata' | 'pitta' | 'kapha'

  @column.dateTime({ autoCreate: true })
  declare createdAt: DateTime

  @column.dateTime({ autoCreate: true, autoUpdate: true })
  declare updatedAt: DateTime | null
}
