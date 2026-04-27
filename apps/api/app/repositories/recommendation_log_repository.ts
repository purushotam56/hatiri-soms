import RecommendationLog, {
  type DoshaScores,
  type RecommendationLogAnswer,
  type RecommendationLogProduct,
} from '#models/recommendation_log'

export default class RecommendationLogRepository {
  async create(payload: {
    clientId: number | null
    hatiriStoreId: string | null
    dominantDosha: string
    doshaScores: DoshaScores
    answers: RecommendationLogAnswer[]
    selectedProducts: RecommendationLogProduct[]
  }) {
    return RecommendationLog.create(payload)
  }
}
