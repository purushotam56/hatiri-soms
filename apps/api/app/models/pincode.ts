import { DateTime } from 'luxon'
import { BaseModel, belongsTo, column } from '@adonisjs/lucid/orm'
import type { BelongsTo } from '@adonisjs/lucid/types/relations'
import State from '#models/state'

export default class Pincode extends BaseModel {
  static table = 'pincodes'

  @column({ isPrimary: true })
  declare id: number

  @column()
  declare stateId: number

  @column()
  declare code: string

  @column()
  declare isActive: boolean

  @belongsTo(() => State, {
    foreignKey: 'stateId',
  })
  declare state: BelongsTo<typeof State>

  @column.dateTime({ autoCreate: true })
  declare createdAt: DateTime

  @column.dateTime({ autoCreate: true, autoUpdate: true })
  declare updatedAt: DateTime | null
}
