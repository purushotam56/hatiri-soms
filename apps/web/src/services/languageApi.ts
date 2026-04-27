const API_BASE_URL = import.meta.env.VITE_API_BASE_URL ?? 'http://localhost:3333/api'

export interface Language {
  code: string
  title: string
  isEnabled: boolean
}

export interface LanguageWithUILabels {
  code: string
  title: string
  vataText: string
  pittaText: string
  kaphaText: string
  questionText: string
  answerText: string
}

export interface QuestionOption {
  id: number
  text: string
  doshaTags: Array<'vata' | 'pitta' | 'kapha'>
  weight: number
  isCorrect: boolean
  vataScore: number
  pittaScore: number
  kaphaScore: number
  bestMatch: 'vata' | 'pitta' | 'kapha'
}

export interface Question {
  id: number
  text: string
  options: QuestionOption[]
}

export interface QuestionsWithTranslationsResponse {
  language: LanguageWithUILabels
  questions: Question[]
}

/**
 * Get all available languages
 */
export async function getLanguages(): Promise<{ languages: Language[] }> {
  const response = await fetch(`${API_BASE_URL}/languages`, {
    method: 'GET',
    headers: {
      'Content-Type': 'application/json',
    },
  })

  if (!response.ok) {
    throw new Error(`Failed to get languages: ${response.statusText}`)
  }

  return response.json()
}

/**
 * Get questions with translations for a specific language
 */
export async function getQuestionsWithTranslations(
  languageCode: string
): Promise<QuestionsWithTranslationsResponse> {
  const response = await fetch(`${API_BASE_URL}/languages/${languageCode}/questions`, {
    method: 'GET',
    headers: {
      'Content-Type': 'application/json',
    },
  })

  if (!response.ok) {
    throw new Error(`Failed to get questions: ${response.statusText}`)
  }

  return response.json()
}
