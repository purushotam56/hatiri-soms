import { DateTime } from 'luxon'
import { BaseModel, column } from '@adonisjs/lucid/orm'

export type DoshaScores = {
  vata: number
  pitta: number
  kapha: number
}

export type RecommendationLogAnswer = {
  questionId: number
  optionId: number
}

export type RecommendationLogProduct = {
  id: number
  name: string
  tags: string[]
}

export default class RecommendationLog extends BaseModel {
  static table = 'recommendation_logs'

  @column({ isPrimary: true })
  declare id: number

  @column()
  declare clientId: number | null

  @column()
  declare hatiriStoreId: string | null

  @column()
  declare dominantDosha: string

  @column({
    prepare: (value: DoshaScores) => JSON.stringify(value),
    consume: (value: string | DoshaScores) => (typeof value === 'string' ? JSON.parse(value) : value),
  })
  declare doshaScores: DoshaScores

  @column({
    prepare: (value: RecommendationLogAnswer[]) => JSON.stringify(value),
    consume: (value: string | RecommendationLogAnswer[]) =>
      typeof value === 'string' ? JSON.parse(value) : value,
  })
  declare answers: RecommendationLogAnswer[]

  @column({
    prepare: (value: RecommendationLogProduct[]) => JSON.stringify(value),
    consume: (value: string | RecommendationLogProduct[]) =>
      typeof value === 'string' ? JSON.parse(value) : value,
  })
  declare selectedProducts: RecommendationLogProduct[]

  @column.dateTime({ autoCreate: true })
  declare createdAt: DateTime

  @column.dateTime({ autoCreate: true, autoUpdate: true })
  declare updatedAt: DateTime | null
}
