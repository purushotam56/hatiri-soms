import { DateTime } from 'luxon'
import { BaseModel, column } from '@adonisjs/lucid/orm'

export default class Upload extends BaseModel {
  static table = 'uploads'

  @column({ isPrimary: true })
  declare id: number

  @column()
  declare disk: string

  @column()
  declare bucket: string | null

  @column()
  declare directory: string

  @column()
  declare filename: string

  @column()
  declare originalName: string

  @column()
  declare mimeType: string | null

  @column()
  declare size: number

  @column()
  declare url: string

  @column.dateTime({ autoCreate: true })
  declare createdAt: DateTime

  @column.dateTime({ autoCreate: true, autoUpdate: true })
  declare updatedAt: DateTime | null
}