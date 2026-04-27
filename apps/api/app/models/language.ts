import { DateTime } from 'luxon'
import { BaseModel, column } from '@adonisjs/lucid/orm'

export default class Language extends BaseModel {
  static table = 'languages'

  @column({ isPrimary: true })
  declare id: number

  @column()
  declare title: string

  @column()
  declare code: string

  @column()
  declare isEnabled: boolean

  @column()
  declare vataText: string

  @column()
  declare pittaText: string

  @column()
  declare kaphaText: string

  @column()
  declare questionText: string

  @column()
  declare answerText: string

  @column.dateTime({ autoCreate: true })
  declare createdAt: DateTime

  @column.dateTime({ autoCreate: true, autoUpdate: true })
  declare updatedAt: DateTime | null
}
