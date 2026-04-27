export type DoshaTag = 'vata' | 'pitta' | 'kapha'

export type AdminUser = {
  id: number
  email: string
  fullName: string | null
  role?: 'super_admin' | 'staff'
  isActive?: boolean
}

export type AdminLoginResponse = {
  data: {
    user: AdminUser
    token: string
  }
}

export type QuestionDto = {
  id: number
  text: string
}

export type QuestionsResponse = {
  data: Array<{
    id: number
    text: string
    created_at?: string
    createdAt?: string
    options: Array<{
      id: number
      text: string
      dosha_tags: DoshaTag[]
      weight: number
      is_correct?: boolean
      isCorrect?: boolean
      vata_score?: number
      pitta_score?: number
      kapha_score?: number
      best_match?: DoshaTag
    }>
  }>
}

export type QuestionCreateResponse = {
  data: QuestionDto
}

export type OptionCreateResponse = {
  data: {
    id: number
    questionId: number
    text: string
    doshaTags: DoshaTag[]
    weight: number
    isCorrect?: boolean
  }
}
